import {
  IncotermCode,
  RouteSegment,
  Shipment,
} from '../types/logistics';
import { INCOTERMS_DATA } from './incotermsData';
import { buildRouteSegments } from './worldBuildings';

export interface EmissionFactorSpec {
  id: 'diesel_truck' | 'ev_biodiesel_truck' | 'rail_freight' | 'sea_container' | 'air_freight';
  labelEn: string;
  labelVi: string;
  gCo2ePerTkm: number; // GLEC Framework v3 / ISO 14083 Well-to-Wheel
  mjPerTkm: number; // Energy intensity (MJ / tonne-km)
}

export const GLEC_EMISSION_FACTORS: Record<EmissionFactorSpec['id'], EmissionFactorSpec> = {
  diesel_truck: {
    id: 'diesel_truck',
    labelEn: 'Heavy Diesel Truck',
    labelVi: 'Xe đầu kéo Diesel',
    gCo2ePerTkm: 62,
    mjPerTkm: 0.85,
  },
  ev_biodiesel_truck: {
    id: 'ev_biodiesel_truck',
    labelEn: 'Biodiesel / Electric Truck',
    labelVi: 'Xe tải Điện / Diesel sinh học',
    gCo2ePerTkm: 24,
    mjPerTkm: 0.38,
  },
  rail_freight: {
    id: 'rail_freight',
    labelEn: 'Electric Rail Freight',
    labelVi: 'Đường sắt Vận tải hàng hóa',
    gCo2ePerTkm: 22,
    mjPerTkm: 0.32,
  },
  sea_container: {
    id: 'sea_container',
    labelEn: 'Container Sea Vessel',
    labelVi: 'Tàu Container Biển',
    gCo2ePerTkm: 16,
    mjPerTkm: 0.21,
  },
  air_freight: {
    id: 'air_freight',
    labelEn: 'Dedicated Air Freighter',
    labelVi: 'Máy bay Chở hàng (Air Cargo)',
    gCo2ePerTkm: 602,
    mjPerTkm: 8.2,
  },
};

export interface SegmentEmissionMetric {
  segmentIndex: number;
  distanceKm: number;
  factorId: EmissionFactorSpec['id'];
  gCo2ePerTkm: number;
  kgCo2e: number;
  energyMJ: number;
  intensity: 'low' | 'medium' | 'high';
}

export interface ShipmentEmissionSummary {
  totalKgCO2e: number;
  totalEnergyMJ: number;
  totalDistanceKm: number;
  traditionalKgCO2e: number;
  traditionalEnergyMJ: number;
  greenKgCO2e: number;
  greenEnergyMJ: number;
  referenceHighCarbonKgCO2e: number;
  savedPercentVsReference: number;
  greenReductionPercent: number;
  segments: SegmentEmissionMetric[];
}

export interface TraditionalVsGreenComparison {
  traditional: {
    costUsd: number;
    transitDays: number;
    energyMJ: number;
    carbonKgCO2e: number;
  };
  green: {
    costUsd: number;
    transitDays: number;
    energyMJ: number;
    carbonKgCO2e: number;
  };
  co2SavedKg: number;
  co2SavedPercent: number;
  energySavedMJ: number;
  energySavedPercent: number;
  costDeltaUsd: number;
  timeDeltaDays: number;
}

export function estimateSegmentDistanceKm(seg: RouteSegment): number {
  if (seg.isStationaryDock) return 0;
  if (seg.mode === 'sea') return 10800;
  if (seg.mode === 'air') return 9600;
  if (seg.mode === 'rail') {
    if (seg.from === 'rail_terminal' && (seg.to === 'customs' || seg.to === 'container_yard')) {
      return 480;
    }
    return 65;
  }
  // Road segments
  if (
    (seg.from === 'supplier' && seg.to === 'factory') ||
    (seg.from === 'factory' && seg.to === 'packaging') ||
    (seg.from === 'packaging' && seg.to === 'warehouse') ||
    (seg.from === 'factory' && seg.to === 'warehouse')
  ) {
    return 18;
  }
  if (seg.from === 'distribution' || seg.to === 'distribution' || seg.to === 'importer') {
    return 120;
  }
  if (seg.to === 'retail' || seg.to === 'fulfillment') {
    return 28;
  }
  return 55;
}

export function resolveSegmentFactor(
  seg: RouteSegment,
  greenMode: boolean
): EmissionFactorSpec {
  // Never convert ocean-crossing or air-crossing segments to rail.
  // Ocean stays container_ship (Green Methanol + Slow Steaming in Green Mode).
  // Air stays cargo_aircraft (SAF blend in Green Mode).
  // Inland road strictly uses EV / Biodiesel Truck in Green Mode; rail only applies where seg.mode === 'rail'.
  if (seg.mode === 'air') return GLEC_EMISSION_FACTORS.air_freight;
  if (seg.mode === 'sea') return GLEC_EMISSION_FACTORS.sea_container;
  if (seg.mode === 'rail') return GLEC_EMISSION_FACTORS.rail_freight;
  return greenMode
    ? GLEC_EMISSION_FACTORS.ev_biodiesel_truck
    : GLEC_EMISSION_FACTORS.diesel_truck;
}

function getEffectiveValues(
  seg: RouteSegment,
  greenMode: boolean
): { gCo2ePerTkm: number; mjPerTkm: number; factorId: EmissionFactorSpec['id'] } {
  const factor = resolveSegmentFactor(seg, greenMode);
  if (!greenMode) {
    return {
      gCo2ePerTkm: factor.gCo2ePerTkm,
      mjPerTkm: factor.mjPerTkm,
      factorId: factor.id,
    };
  }
  if (seg.mode === 'sea') {
    // Container ship using Green Methanol & Slow Steaming (~9 gCO2e/t-km)
    return {
      gCo2ePerTkm: 9,
      mjPerTkm: 0.14,
      factorId: factor.id,
    };
  }
  if (seg.mode === 'air') {
    // Dedicated air freighter using Sustainable Aviation Fuel (SAF)
    return {
      gCo2ePerTkm: 270,
      mjPerTkm: 4.8,
      factorId: factor.id,
    };
  }
  if (seg.mode === 'rail') {
    // Renewable-grid electric freight rail (inland rail_terminal corridors only)
    return {
      gCo2ePerTkm: 18,
      mjPerTkm: 0.26,
      factorId: factor.id,
    };
  }
  // Inland road segment strictly uses EV / Biodiesel Truck (24 gCO2e/t-km)
  return {
    gCo2ePerTkm: factor.gCo2ePerTkm,
    mjPerTkm: factor.mjPerTkm,
    factorId: factor.id,
  };
}

export function getSegmentCarbonIntensity(
  seg: RouteSegment,
  greenMode: boolean
): { level: 'low' | 'medium' | 'high'; hex: string; gPerTkm: number } {
  const { gCo2ePerTkm: effectiveG } = getEffectiveValues(seg, greenMode);

  if (effectiveG <= 25) {
    return { level: 'low', hex: '#3E9B63', gPerTkm: effectiveG };
  }
  if (effectiveG <= 100) {
    return { level: 'medium', hex: '#D98A3C', gPerTkm: effectiveG };
  }
  return { level: 'high', hex: '#D9534D', gPerTkm: effectiveG };
}

export function computeSegmentEmissions(
  seg: RouteSegment,
  segmentIndex: number,
  weightKg: number,
  greenMode: boolean
): SegmentEmissionMetric {
  const tonnes = Math.max(0.5, weightKg / 1000);
  const distanceKm = estimateSegmentDistanceKm(seg);
  const { gCo2ePerTkm: effectiveG, mjPerTkm: effectiveMj, factorId } = getEffectiveValues(
    seg,
    greenMode
  );

  if (seg.isStationaryDock) {
    const craneCo2 = greenMode ? 4.5 : 11.5;
    const craneMj = greenMode ? 65 : 145;
    return {
      segmentIndex,
      distanceKm: 0,
      factorId,
      gCo2ePerTkm: effectiveG,
      kgCo2e: craneCo2,
      energyMJ: craneMj,
      intensity: 'low',
    };
  }

  const kgCo2e = (tonnes * distanceKm * effectiveG) / 1000;
  const energyMJ = tonnes * distanceKm * effectiveMj;

  const intensity: 'low' | 'medium' | 'high' =
    effectiveG <= 25 ? 'low' : effectiveG <= 100 ? 'medium' : 'high';

  return {
    segmentIndex,
    distanceKm,
    factorId,
    gCo2ePerTkm: Math.round(effectiveG),
    kgCo2e,
    energyMJ,
    intensity,
  };
}

export function computeShipmentEmissions(
  shipment: Shipment,
  greenMode = false
): ShipmentEmissionSummary {
  const segments = buildRouteSegments(
    shipment.routeNodes,
    shipment.transportMode,
    shipment.direction ?? 'export'
  );

  const traditionalSegs = segments.map((s, idx) =>
    computeSegmentEmissions(s, idx, shipment.weightKg, false)
  );
  const greenSegs = segments.map((s, idx) =>
    computeSegmentEmissions(s, idx, shipment.weightKg, true)
  );
  const activeSegs = greenMode ? greenSegs : traditionalSegs;

  const sumCo2 = (arr: SegmentEmissionMetric[]) =>
    arr.reduce((acc, item) => acc + item.kgCo2e, 0);
  const sumMj = (arr: SegmentEmissionMetric[]) =>
    arr.reduce((acc, item) => acc + item.energyMJ, 0);

  const totalDistanceKm = activeSegs.reduce((acc, item) => acc + item.distanceKm, 0);
  const traditionalKgCO2e = Math.round(sumCo2(traditionalSegs));
  const traditionalEnergyMJ = Math.round(sumMj(traditionalSegs));
  const greenKgCO2e = Math.round(sumCo2(greenSegs));
  const greenEnergyMJ = Math.round(sumMj(greenSegs));
  const totalKgCO2e = greenMode ? greenKgCO2e : traditionalKgCO2e;
  const totalEnergyMJ = greenMode ? greenEnergyMJ : traditionalEnergyMJ;

  // Baseline for modal efficiency comparison: unoptimized diesel-road + air corridor on the same distance & tonnage
  const tonnes = Math.max(0.5, shipment.weightKg / 1000);
  const referenceHighCarbonKgCO2e = Math.max(
    1,
    Math.round((tonnes * Math.max(250, totalDistanceKm) * GLEC_EMISSION_FACTORS.diesel_truck.gCo2ePerTkm) / 1000)
  );

  const savedPercentVsReference = Math.round(
    ((referenceHighCarbonKgCO2e - totalKgCO2e) / referenceHighCarbonKgCO2e) * 100
  );
  const greenReductionPercent =
    traditionalKgCO2e > 0
      ? Math.round(((traditionalKgCO2e - greenKgCO2e) / traditionalKgCO2e) * 100)
      : 0;

  return {
    totalKgCO2e,
    totalEnergyMJ,
    totalDistanceKm,
    traditionalKgCO2e,
    traditionalEnergyMJ,
    greenKgCO2e,
    greenEnergyMJ,
    referenceHighCarbonKgCO2e,
    savedPercentVsReference,
    greenReductionPercent,
    segments: activeSegs,
  };
}

export function compareTraditionalVsGreen(shipment: Shipment): TraditionalVsGreenComparison {
  const summary = computeShipmentEmissions(shipment, false);

  // Traditional vs Green operational trade-off:
  // EV/Biodiesel drayage + rail modal optimization + SAF/slow-steaming adds slight fuel/compliance fee (+4%) & +1 day if ocean slow-steaming
  const tradCost = shipment.estimatedCostUsd;
  const greenCost = Math.round(tradCost * 1.045);
  const tradDays = shipment.estimatedDays;
  const greenDays = shipment.transportMode === 'sea' || shipment.transportMode === 'multimodal'
    ? tradDays + 1
    : tradDays;

  const co2SavedKg = Math.max(0, summary.traditionalKgCO2e - summary.greenKgCO2e);
  const co2SavedPercent =
    summary.traditionalKgCO2e > 0
      ? Math.round((co2SavedKg / summary.traditionalKgCO2e) * 100)
      : 0;
  const energySavedMJ = Math.max(0, summary.traditionalEnergyMJ - summary.greenEnergyMJ);
  const energySavedPercent =
    summary.traditionalEnergyMJ > 0
      ? Math.round((energySavedMJ / summary.traditionalEnergyMJ) * 100)
      : 0;

  return {
    traditional: {
      costUsd: tradCost,
      transitDays: tradDays,
      energyMJ: summary.traditionalEnergyMJ,
      carbonKgCO2e: summary.traditionalKgCO2e,
    },
    green: {
      costUsd: greenCost,
      transitDays: greenDays,
      energyMJ: summary.greenEnergyMJ,
      carbonKgCO2e: summary.greenKgCO2e,
    },
    co2SavedKg,
    co2SavedPercent,
    energySavedMJ,
    energySavedPercent,
    costDeltaUsd: greenCost - tradCost,
    timeDeltaDays: greenDays - tradDays,
  };
}

export function getIncotermEmissionsAccountability(
  incoterm: IncotermCode,
  chainIdx: number,
  isVi: boolean
): { owner: 'seller' | 'buyer' | 'shared'; label: string } {
  const rule = INCOTERMS_DATA[incoterm];
  // Chain indices:
  // 0 Seller Premises, 1 Origin Carrier, 2 Export Customs, 3 Port CY, 4 Main Carriage, 5 Import Customs, 6 Buyer Premises
  if (chainIdx === 0) {
    return {
      owner: 'seller',
      label: isVi ? 'Scope 1/2 Nhà máy (Bán)' : 'Seller Plant Scope 1/2',
    };
  }
  if (chainIdx === 2) {
    return {
      owner: rule.exportClearance === 'Seller' ? 'seller' : 'buyer',
      label:
        rule.exportClearance === 'Seller'
          ? isVi
            ? 'Bán khai dữ liệu phát thải'
            : 'Seller GHG Export Data'
          : isVi
          ? 'Mua khai XK (EXW)'
          : 'Buyer Export Filing',
    };
  }
  if (chainIdx === 5) {
    return {
      owner: rule.importClearance === 'Seller' ? 'seller' : 'buyer',
      label:
        rule.importClearance === 'Seller'
          ? isVi
            ? 'Bán nộp CBAM (DDP)'
            : 'Seller Files CBAM (DDP)'
          : isVi
          ? 'Mua nộp CBAM đích'
          : 'Buyer CBAM Declarant',
    };
  }
  if (chainIdx === 4) {
    const sellerCarriage = rule.transportResponsibility === 'Seller';
    return {
      owner: sellerCarriage ? 'seller' : 'buyer',
      label: sellerCarriage
        ? isVi
          ? 'Bán chọn tàu/hãng (S3)'
          : 'Seller Carrier Choice (S3)'
        : isVi
        ? 'Mua chọn hãng (S3)'
        : 'Buyer Carrier Choice (S3)',
    };
  }
  const sellerPaysNode = chainIdx < rule.costTransferNodeIndex;
  if (chainIdx === rule.costTransferNodeIndex) {
    return {
      owner: 'shared',
      label: isVi ? 'Bàn giao dữ liệu GHG' : 'GHG Data Handover',
    };
  }
  return {
    owner: sellerPaysNode ? 'seller' : 'buyer',
    label: sellerPaysNode
      ? isVi
        ? 'Bán kiểm soát tuyến'
        : 'Seller Route Control'
      : isVi
      ? 'Mua kiểm soát tuyến'
      : 'Buyer Route Control',
  };
}
