import React, { useState } from 'react';
import {
  AlertCircle,
  Anchor,
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Compass,
  FileText,
  Layers,
  Leaf,
  MapPin,
  ShieldAlert,
  Truck,
  Zap,
} from 'lucide-react';
import {
  compareTraditionalVsGreen,
  getIncotermEmissionsAccountability,
} from '../data/greenLogisticsData';
import {
  INCOTERM_CHAIN_NODES,
  INCOTERM_CODES,
  INCOTERMS_DATA,
} from '../data/incotermsData';
import { BUILDING_MAP, buildRouteSegments } from '../data/worldBuildings';
import { getBuildingShort, useI18n } from '../i18n/translations';
import { useLogiStore } from '../store/useLogiStore';
import { BuildingId, IncotermCode, IncotermLayer } from '../types/logistics';

const CHAIN_NODES_VI: Record<string, string> = {
  'Seller Premises': 'Kho Người bán',
  'Origin Carrier': 'Vận tải Nội địa',
  'Export Customs': 'Hải quan XK',
  'Port / Terminal': 'Cảng / Bãi CY',
  'On Board / Main Carriage': 'Lên Tàu / Chặng chính',
  'Import Arrival': 'Cảng Đích / NK',
  'Buyer Premises': 'Kho Người mua',
};

function mapBuildingToChainIndex(
  id: BuildingId,
  idx?: number,
  routeNodes?: BuildingId[]
): number {
  switch (id) {
    case 'supplier':
    case 'factory':
    case 'packaging':
    case 'warehouse':
      return 0; // Seller Premises
    case 'truck_terminal':
    case 'rail_terminal':
      return 1; // Origin Inland Carrier
    case 'customs': {
      if (
        idx !== undefined &&
        routeNodes &&
        (routeNodes.slice(0, idx).includes('seaport') ||
          routeNodes.slice(0, idx).includes('airport'))
      ) {
        return 5; // Destination Import Customs
      }
      return 2; // Export Customs
    }
    case 'container_yard':
      return 3; // Port / Terminal (Alongside / CY)
    case 'seaport':
    case 'airport':
      return 4; // On Board Vessel / First Carrier
    case 'importer':
      return 5; // Destination Port / Importer Arrival
    default:
      return 6; // Buyer Premises (Distribution / Fulfillment / Retail)
  }
}

export const FlowLabView: React.FC = () => {
  const { language, t, isVi } = useI18n();
  const labIncoterm = useLogiStore((s) => s.labIncoterm);
  const compareIncoterm = useLogiStore((s) => s.compareIncoterm);
  const setLabIncoterm = useLogiStore((s) => s.setLabIncoterm);
  const setCompareIncoterm = useLogiStore((s) => s.setCompareIncoterm);
  const shipments = useLogiStore((s) => s.shipments);
  const activeShipmentId = useLogiStore((s) => s.activeShipmentId);
  const updateActiveShipmentIncoterm = useLogiStore(
    (s) => s.updateActiveShipmentIncoterm
  );
  const setActiveNav = useLogiStore((s) => s.setActiveNav);
  const activeLayers = useLogiStore((s) => s.activeLayers);
  const toggleLayer = useLogiStore((s) => s.toggleLayer);
  const greenMode = useLogiStore((s) => s.greenMode);
  const toggleGreenMode = useLogiStore((s) => s.toggleGreenMode);
  const awardLearningProgress = useLogiStore((s) => s.awardLearningProgress);

  const [visibleLayers, setVisibleLayers] = useState<
    Record<'cargo' | 'cost' | 'risk' | 'operational' | 'emissions', boolean>
  >({
    cargo: true,
    cost: true,
    risk: true,
    operational: false,
    emissions: false,
  });
  const [activeNoteTab, setActiveNoteTab] = useState<IncotermLayer>('risk');
  const [compareMode, setCompareMode] = useState(false);
  const [checkpointAnswer, setCheckpointAnswer] = useState<
    Record<string, number | undefined>
  >({});

  const primaryLayers: {
    id: 'cargo' | 'cost' | 'risk' | 'operational' | 'emissions';
    label: string;
  }[] = [
    { id: 'cargo', label: t.flowLab.layerCargo },
    { id: 'cost', label: t.flowLab.layerCost },
    { id: 'risk', label: t.flowLab.layerRisk },
    { id: 'operational', label: t.flowLab.layerOps },
    { id: 'emissions', label: t.flowLab.layerEmissions },
  ];

  const extraLayers: { id: IncotermLayer; label: string }[] = [
    { id: 'document', label: isVi ? 'Chứng từ (Documents)' : 'Documents' },
    { id: 'information', label: isVi ? 'Luồng thông tin (Info)' : 'Information Flow' },
    { id: 'payment', label: isVi ? 'Thanh toán / L/C' : 'Payment / L/C' },
  ];

  const activeShipment =
    shipments.find((s) => s.id === activeShipmentId) ?? shipments[0];
  const routeSegments = activeShipment
    ? buildRouteSegments(
        activeShipment.routeNodes,
        activeShipment.transportMode,
        activeShipment.direction ?? 'export'
      )
    : [];

  const rule = INCOTERMS_DATA[labIncoterm];
  const compRule = INCOTERMS_DATA[compareIncoterm];
  const hasCostRiskSplit = rule.riskTransferNodeIndex !== rule.costTransferNodeIndex;
  const greenComparison = activeShipment
    ? compareTraditionalVsGreen(activeShipment)
    : null;

  const anyModeCodes = INCOTERM_CODES.filter(
    (c) => INCOTERMS_DATA[c].modeGroup === 'any_mode'
  );
  const seaOnlyCodes = INCOTERM_CODES.filter(
    (c) => INCOTERMS_DATA[c].modeGroup === 'sea_inland_waterway'
  );

  const togglePrimaryLayer = (
    id: 'cargo' | 'cost' | 'risk' | 'operational' | 'emissions'
  ) => {
    setVisibleLayers((prev) => ({ ...prev, [id]: !prev[id] }));
    setActiveNoteTab(id);
  };

  const applyToWorld = () => {
    updateActiveShipmentIncoterm(labIncoterm);
    if (!activeLayers.cargoFlow) toggleLayer('cargoFlow');
    if (!activeLayers.costAllocation) toggleLayer('costAllocation');
    if (!activeLayers.riskTransfer) toggleLayer('riskTransfer');
    if (visibleLayers.emissions && !activeLayers.emissions) toggleLayer('emissions');
    setActiveNav('world');
  };

  const handleQuestionAnswer = (
    key: string,
    pickedIdx: number,
    correctIdx: number,
    xpLabel: string
  ) => {
    setCheckpointAnswer((prev) => ({ ...prev, [key]: pickedIdx }));
    if (pickedIdx === correctIdx) {
      awardLearningProgress(
        key,
        70,
        'International Trade',
        xpLabel,
        labIncoterm === 'CIF' || labIncoterm === 'CIP'
          ? 'Incoterms Risk/Cost Strategist'
          : undefined
      );
    }
  };

  const chainLabel = (raw: string) => (isVi ? CHAIN_NODES_VI[raw] ?? raw : raw);

  const partyLabel = (party: string) => {
    if (!isVi) return party;
    if (party === 'Seller') return 'Người bán (Seller)';
    if (party === 'Buyer') return 'Người mua (Buyer)';
    return party;
  };

  const renderOperationalOwner = (chainIdx: number) => {
    if (chainIdx === 0) {
      if (isVi) {
        return rule.code === 'EXW'
          ? 'Người bán xếp sẵn; Người mua bốc hàng'
          : 'Người bán đóng gói & bốc hàng';
      }
      return rule.code === 'EXW'
        ? 'Seller stages; Buyer loads'
        : 'Seller packs & loads';
    }
    if (chainIdx === 1) {
      if (isVi) {
        return rule.code === 'EXW' || rule.code === 'FCA' || rule.code === 'FAS' || rule.code === 'FOB'
          ? rule.code === 'EXW'
            ? 'Người mua thuê xe kéo'
            : 'Người bán giao tại điểm chỉ định'
          : 'Người bán thuê vận tải nội địa';
      }
      return rule.code === 'EXW' || rule.code === 'FCA' || rule.code === 'FAS' || rule.code === 'FOB'
        ? rule.code === 'EXW'
          ? 'Buyer drayage'
          : 'Seller to named handover'
        : 'Seller inland carriage';
    }
    if (chainIdx === 2) {
      return isVi
        ? `${partyLabel(rule.exportClearance)} khai HQ xuất`
        : `${rule.exportClearance} files export`;
    }
    if (chainIdx === 3) {
      if (isVi) {
        return rule.code === 'EXW' || rule.code === 'FCA'
          ? 'Người mua hạ bãi CY'
          : 'Người bán đưa vào CY / Dọc mạn';
      }
      return rule.code === 'EXW' || rule.code === 'FCA'
        ? 'Buyer CY/Terminal'
        : 'Seller CY/Alongside';
    }
    if (chainIdx === 4) {
      if (isVi) {
        return rule.transportResponsibility === 'Seller'
          ? 'Người bán đặt cước tàu/bay chính'
          : 'Người mua thuê tàu/chuyến bay';
      }
      return rule.transportResponsibility === 'Seller'
        ? 'Seller books main freight'
        : 'Buyer books vessel/flight';
    }
    if (chainIdx === 5) {
      return isVi
        ? `${partyLabel(rule.importClearance)} thông quan NK`
        : `${rule.importClearance} clears import`;
    }
    if (isVi) {
      return rule.code === 'DPU'
        ? 'Người bán dỡ hàng tại đích'
        : rule.code === 'DAP' || rule.code === 'DDP'
        ? 'Người bán giao; Người mua dỡ'
        : 'Người mua vận tải nội địa đích';
    }
    return rule.code === 'DPU'
      ? 'Seller unloads'
      : rule.code === 'DAP' || rule.code === 'DDP'
      ? 'Seller delivers; Buyer unloads'
      : 'Buyer inland delivery';
  };

  return (
    <div className="flex-1 overflow-y-auto lw-app p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {t.flowLab.title}
            </h1>
            <p className="text-sm lw-muted mt-1">
              {t.flowLab.subtitle} ({activeShipment?.id})
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCompareMode((v) => !v)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                compareMode
                  ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                  : 'lw-panel border-[var(--border-subtle)] hover:border-[#168A8A]'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>
                {compareMode
                  ? t.flowLab.singleMode
                  : `${t.flowLab.compareMode} (FOB vs CIF)`}
              </span>
            </button>
            <button
              onClick={applyToWorld}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#168A8A] text-white text-xs font-semibold hover:bg-[#127272] transition-colors"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>
                {t.flowLab.applyToWorld} ({labIncoterm})
              </span>
            </button>
          </div>
        </div>

        {/* Rule Selector Grouped Explicitly by Transport Mode */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 lw-panel rounded-xl border p-4">
            <div className="flex items-center gap-2 text-xs font-semibold mb-2.5">
              <Truck className="w-4 h-4 text-[#168A8A]" />
              <span>{t.flowLab.modeAny} (7)</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {anyModeCodes.map((code) => (
                <button
                  key={code}
                  onClick={() => setLabIncoterm(code)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                    labIncoterm === code
                      ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#E99A43] dark:text-[#17232E] dark:border-[#E99A43]'
                      : 'lw-surface border-transparent hover:border-[#168A8A]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 lw-panel rounded-xl border p-4">
            <div className="flex items-center gap-2 text-xs font-semibold mb-2.5">
              <Anchor className="w-4 h-4 text-[#168A8A]" />
              <span>{t.flowLab.modeSea} (4)</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {seaOnlyCodes.map((code) => (
                <button
                  key={code}
                  onClick={() => setLabIncoterm(code)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                    labIncoterm === code
                      ? 'bg-[#168A8A] text-white border-[#168A8A]'
                      : 'bg-[#168A8A]/12 text-[#17232E] dark:text-[#EAF0F4] border-transparent hover:border-[#168A8A]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* COMPARISON MODE */}
        {compareMode && (
          <div className="lw-panel rounded-xl border p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[var(--border-subtle)]">
              <h2 className="text-base font-bold">
                {isVi ? 'So sánh Đối chiếu:' : 'Side-by-Side Comparison:'}{' '}
                {rule.code} vs {compRule.code}
              </h2>
              <div className="flex items-center gap-2 text-xs">
                <span className="lw-muted">
                  {isVi ? `So sánh ${rule.code} với:` : `Compare ${rule.code} against:`}
                </span>
                <select
                  value={compareIncoterm}
                  onChange={(e) => setCompareIncoterm(e.target.value as IncotermCode)}
                  className="px-2.5 py-1.5 rounded-lg border lw-input font-mono font-semibold"
                >
                  {INCOTERM_CODES.map((c) => (
                    <option key={c} value={c}>
                      {c} — {INCOTERMS_DATA[c].name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] lw-muted">
                    <th className="py-2.5 pr-4 font-semibold">
                      {isVi ? 'Tiêu chí Nghiệp vụ' : 'Dimension'}
                    </th>
                    <th className="py-2.5 px-4 font-bold text-[#17232E] dark:text-[#EAF0F4]">
                      {rule.code} ({rule.name})
                    </th>
                    <th className="py-2.5 pl-4 font-bold text-[#168A8A] dark:text-[#4AD1D1]">
                      {compRule.code} ({compRule.name})
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  <tr>
                    <td className="py-2.5 pr-4 font-medium lw-muted">
                      {isVi ? 'Phương thức áp dụng' : 'Applicable Modes'}
                    </td>
                    <td className="py-2.5 px-4">{rule.modeLabel}</td>
                    <td className="py-2.5 pl-4">{compRule.modeLabel}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium lw-muted">
                      {t.flowLab.deliveryPoint}
                    </td>
                    <td className="py-2.5 px-4">{rule.deliveryPoint}</td>
                    <td className="py-2.5 pl-4">{compRule.deliveryPoint}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium lw-muted">
                      {t.flowLab.riskTransfer}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-[#C06D1C] dark:text-[#E99A43]">
                      {rule.riskTransferLabel}
                    </td>
                    <td className="py-2.5 pl-4 font-medium text-[#C06D1C] dark:text-[#E99A43]">
                      {compRule.riskTransferLabel}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium lw-muted">
                      {t.flowLab.costSplit}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-[#168A8A] dark:text-[#4AD1D1]">
                      {rule.costTransferLabel}
                    </td>
                    <td className="py-2.5 pl-4 font-medium text-[#168A8A] dark:text-[#4AD1D1]">
                      {compRule.costTransferLabel}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium lw-muted">
                      {isVi ? 'Thuê Vận tải chính' : 'Transport Responsibility'}
                    </td>
                    <td className="py-2.5 px-4 font-semibold">
                      {partyLabel(rule.transportResponsibility)}{' '}
                      {isVi ? 'thuê chặng chính' : 'arranges main carriage'}
                    </td>
                    <td className="py-2.5 pl-4 font-semibold">
                      {partyLabel(compRule.transportResponsibility)}{' '}
                      {isVi ? 'thuê chặng chính' : 'arranges main carriage'}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium lw-muted">
                      {t.flowLab.exportClearance} / {t.flowLab.importClearance}
                    </td>
                    <td className="py-2.5 px-4">
                      XK: {partyLabel(rule.exportClearance)} · NK: {partyLabel(rule.importClearance)}
                    </td>
                    <td className="py-2.5 pl-4">
                      XK: {partyLabel(compRule.exportClearance)} · NK: {partyLabel(compRule.importClearance)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium lw-muted">
                      {t.flowLab.insurance}
                    </td>
                    <td className="py-2.5 px-4">{rule.insuranceObligation}</td>
                    <td className="py-2.5 pl-4">{compRule.insuranceObligation}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium lw-muted">
                      {t.flowLab.namedPlace}
                    </td>
                    <td className="py-2.5 px-4 lw-muted">{rule.namedPlaceContext}</td>
                    <td className="py-2.5 pl-4 lw-muted">{compRule.namedPlaceContext}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* INTERACTIVE VISUALIZATION MATRIX CONNECTED TO ACTUAL LOGI WORLD ROUTE */}
        <div className="lw-panel rounded-xl border p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-[#168A8A] dark:text-[#4AD1D1]">
                {rule.modeLabel}
              </div>
              <h2 className="text-xl font-bold mt-0.5">
                {rule.code} — {rule.name}
              </h2>
              <p className="text-sm lw-muted mt-1 max-w-3xl">
                {rule.summary}
              </p>
            </div>
            {hasCostRiskSplit && (
              <div className="px-3.5 py-2.5 rounded-lg bg-[#E99A43]/15 border border-[#E99A43]/60 text-xs text-[#7A4510] dark:text-[#F6C486] max-w-sm flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#E99A43]" />
                <span>
                  <strong>
                    {isVi ? 'Tách điểm Chi phí & Rủi ro!' : 'Cost & Risk Split!'}
                  </strong>{' '}
                  {isVi
                    ? `Theo ${rule.code}, Người bán trả cước tới ${chainLabel(INCOTERM_CHAIN_NODES[rule.costTransferNodeIndex])}, nhưng Rủi ro đã chuyển giao sớm hơn tại ${chainLabel(INCOTERM_CHAIN_NODES[rule.riskTransferNodeIndex])}.`
                    : `Under ${rule.code}, Seller pays freight to ${INCOTERM_CHAIN_NODES[rule.costTransferNodeIndex]}, while Risk transfers earlier at ${INCOTERM_CHAIN_NODES[rule.riskTransferNodeIndex]}.`}
                </span>
              </div>
            )}
          </div>

          {/* Named Place Dependency Callout */}
          <div className="p-3.5 rounded-lg bg-[#168A8A]/10 border border-[#168A8A]/35 text-xs flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#168A8A] dark:text-[#4AD1D1] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#168A8A] dark:text-[#4AD1D1]">
                {t.flowLab.namedPlace} ({rule.code}):{' '}
              </span>
              {rule.namedPlaceContext}
            </div>
          </div>

          {/* Separate Visualization Layer Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold mr-1">
                <Layers className="w-4 h-4 text-[#168A8A]" />
                {isVi ? 'Các lớp trực quan độc lập:' : 'Separate Visualization Layers:'}
              </span>
              {primaryLayers.map((layer) => (
                <button
                  key={layer.id}
                  onClick={() => togglePrimaryLayer(layer.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    visibleLayers[layer.id]
                      ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                      : 'lw-surface lw-muted border-[var(--border-subtle)] hover:border-[#168A8A]'
                  }`}
                >
                  {layer.label}
                </button>
              ))}
            </div>
            <span className="text-[11px] lw-muted">
              {isVi
                ? 'Chi phí (Cost) và Rủi ro (Risk) được tách biệt thành 2 dải riêng'
                : 'Cost and Risk are tracked independently below'}
            </span>
          </div>

          {/* CONNECTED LOGI WORLD ROUTE VISUALIZATION */}
          {activeShipment && (
            <div className="p-4 rounded-xl lw-surface border space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold">
                  {isVi ? 'Ánh xạ Tuyến 3D trực tiếp:' : 'Live LOGI WORLD Route Mapping:'}{' '}
                  {activeShipment.id} ({activeShipment.title})
                </div>
                <div className="text-[11px] font-mono text-[#168A8A] dark:text-[#4AD1D1]">
                  {t.world.statusLabel}: {t.statuses[activeShipment.status]} ·{' '}
                  {getBuildingShort(
                    activeShipment.currentLocation,
                    language,
                    BUILDING_MAP[activeShipment.currentLocation].shortName
                  )}
                </div>
              </div>

              <div className="overflow-x-auto pb-1">
                <div className="min-w-[760px] space-y-3">
                  {/* Layer 1: Cargo Movement along World Buildings */}
                  {visibleLayers.cargo && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold">
                        {isVi ? 'Lớp 1 · ' : 'Layer 1 · '}
                        {t.flowLab.layerCargo} (
                        {activeShipment.routeNodes
                          .map((n) => getBuildingShort(n, language, BUILDING_MAP[n].shortName))
                          .join(' → ')}
                        )
                      </div>
                      <div
                        className="grid gap-2"
                        style={{
                          gridTemplateColumns: `repeat(${activeShipment.routeNodes.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {activeShipment.routeNodes.map((nodeId, idx) => {
                          const b = BUILDING_MAP[nodeId];
                          const seg = routeSegments[idx];
                          const isCurrentLoc = activeShipment.currentLocation === nodeId;
                          const isCompleted = idx < activeShipment.currentSegmentIndex;
                          return (
                            <div
                              key={`${nodeId}-${idx}`}
                              className={`p-2 rounded-lg border text-center transition-colors ${
                                isCurrentLoc
                                  ? 'bg-[#E99A43] text-[#17232E] border-[#C06D1C] font-bold'
                                  : isCompleted
                                  ? 'bg-[#168A8A]/18 border-[#168A8A]/50'
                                  : 'lw-panel border-[var(--border-subtle)]'
                              }`}
                            >
                              <div className="text-[11px] font-bold truncate">
                                {getBuildingShort(nodeId, language, b.shortName)}
                              </div>
                              <div
                                className={`text-[10px] mt-0.5 truncate ${
                                  isCurrentLoc ? 'text-[#17232E]/85' : 'lw-muted'
                                }`}
                              >
                                {seg
                                  ? seg.vehicle.replace('_', ' ')
                                  : isVi
                                  ? 'Điểm đích'
                                  : 'Destination'}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Layer 2: Cost Responsibility (Strictly separate from Risk) */}
                  {visibleLayers.cost && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#168A8A] dark:text-[#4AD1D1]">
                        <span>
                          {isVi ? 'Lớp 2 · ' : 'Layer 2 · '}
                          {t.flowLab.layerCost} ({rule.costTransferLabel})
                        </span>
                        <span>
                          {isVi
                            ? 'Xanh Teal = Người bán trả · Cam = Người mua trả'
                            : 'Teal = Seller Pays · Orange = Buyer Pays'}
                        </span>
                      </div>
                      <div
                        className="grid gap-2"
                        style={{
                          gridTemplateColumns: `repeat(${activeShipment.routeNodes.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {activeShipment.routeNodes.map((nodeId, idx) => {
                          const chainIdx = mapBuildingToChainIndex(
                            nodeId,
                            idx,
                            activeShipment.routeNodes
                          );
                          const sellerPays = chainIdx < rule.costTransferNodeIndex;
                          const isBoundary = chainIdx === rule.costTransferNodeIndex;
                          return (
                            <div
                              key={`cost-${nodeId}-${idx}`}
                              className={`h-8 rounded-md flex items-center justify-center text-[10px] font-bold px-1 text-center ${
                                isBoundary
                                  ? 'bg-[#17232E] text-white ring-2 ring-[#168A8A] dark:bg-[#168A8A] dark:ring-white'
                                  : sellerPays
                                  ? 'bg-[#168A8A] text-white'
                                  : 'bg-[#E99A43] text-[#17232E]'
                              }`}
                            >
                              {isBoundary
                                ? isVi
                                  ? 'ĐIỂM PHÍ'
                                  : 'COST POINT'
                                : sellerPays
                                ? isVi
                                  ? 'Bán trả'
                                  : 'Seller Pays'
                                : isVi
                                ? 'Mua trả'
                                : 'Buyer Pays'}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Layer 3: Risk Transfer (Strictly separate from Cost) */}
                  {visibleLayers.risk && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#C06D1C] dark:text-[#E99A43]">
                        <span>
                          {isVi ? 'Lớp 3 · ' : 'Layer 3 · '}
                          {t.flowLab.layerRisk} ({rule.riskTransferLabel})
                        </span>
                        <span>
                          {isVi
                            ? 'Xanh lá = Rủi ro Người bán · Xám = Rủi ro Người mua'
                            : 'Green = Seller Risk · Slate = Buyer Risk'}
                        </span>
                      </div>
                      <div
                        className="grid gap-2"
                        style={{
                          gridTemplateColumns: `repeat(${activeShipment.routeNodes.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {activeShipment.routeNodes.map((nodeId, idx) => {
                          const chainIdx = mapBuildingToChainIndex(
                            nodeId,
                            idx,
                            activeShipment.routeNodes
                          );
                          const sellerRisk = chainIdx < rule.riskTransferNodeIndex;
                          const isBoundary = chainIdx === rule.riskTransferNodeIndex;
                          return (
                            <div
                              key={`risk-${nodeId}-${idx}`}
                              className={`h-8 rounded-md flex items-center justify-center text-[10px] font-bold px-1 text-center ${
                                isBoundary
                                  ? 'bg-[#D9534D] text-white ring-2 ring-[#E99A43]'
                                  : sellerRisk
                                  ? 'bg-[#45A56A] text-white'
                                  : 'bg-[#526575]/25 text-[#17232E] dark:bg-[#263746] dark:text-[#A9B7C2]'
                              }`}
                            >
                              {isBoundary
                                ? isVi
                                  ? 'CHUYỂN RỦI RO'
                                  : 'RISK POINT'
                                : sellerRisk
                                ? isVi
                                  ? 'RR Bán'
                                  : 'Seller Risk'
                                : isVi
                                ? 'RR Mua'
                                : 'Buyer Risk'}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Layer 4: Operational Responsibility */}
                  {visibleLayers.operational && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold">
                        <span>
                          {isVi ? 'Lớp 4 · ' : 'Layer 4 · '}
                          {t.flowLab.layerOps}
                        </span>
                        <span className="lw-muted">
                          XK: {partyLabel(rule.exportClearance)} ·{' '}
                          {isVi ? 'Chặng chính' : 'Carriage'}: {partyLabel(rule.transportResponsibility)} · NK:{' '}
                          {partyLabel(rule.importClearance)}
                        </span>
                      </div>
                      <div
                        className="grid gap-2"
                        style={{
                          gridTemplateColumns: `repeat(${activeShipment.routeNodes.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {activeShipment.routeNodes.map((nodeId, idx) => {
                          const chainIdx = mapBuildingToChainIndex(
                            nodeId,
                            idx,
                            activeShipment.routeNodes
                          );
                          return (
                            <div
                              key={`ops-${nodeId}-${idx}`}
                              className="p-1.5 rounded-md lw-panel border text-[10px] font-medium text-center leading-tight flex items-center justify-center min-h-[36px]"
                            >
                              {renderOperationalOwner(chainIdx)}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Layer 5: Emissions & EU CBAM Accountability */}
                  {visibleLayers.emissions && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#3E9B63] dark:text-[#6EE7A8]">
                        <span className="flex items-center gap-1.5">
                          <Leaf className="w-3.5 h-3.5" />
                          <span>
                            {isVi ? 'Lớp 5 · ' : 'Layer 5 · '}
                            {t.flowLab.layerEmissions}
                          </span>
                        </span>
                        <span className="lw-muted font-normal">
                          {isVi
                            ? 'Trách nhiệm Scope 1/3 & Khai báo CBAM'
                            : 'Scope 1/3 Control & CBAM Filing'}
                        </span>
                      </div>
                      <div
                        className="grid gap-2"
                        style={{
                          gridTemplateColumns: `repeat(${activeShipment.routeNodes.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {activeShipment.routeNodes.map((nodeId, idx) => {
                          const chainIdx = mapBuildingToChainIndex(
                            nodeId,
                            idx,
                            activeShipment.routeNodes
                          );
                          const acc = getIncotermEmissionsAccountability(
                            rule.code,
                            chainIdx,
                            isVi
                          );
                          const cls =
                            acc.owner === 'seller'
                              ? 'bg-[#3E9B63]/18 text-[#1D5432] dark:text-[#9BE2B5] border-[#3E9B63]/50'
                              : acc.owner === 'shared'
                              ? 'bg-[#168A8A]/18 text-[#168A8A] dark:text-[#4AD1D1] border-[#168A8A]/50'
                              : 'bg-[#E99A43]/18 text-[#8D4E10] dark:text-[#F6C486] border-[#E99A43]/50';
                          return (
                            <div
                              key={`em-${nodeId}-${idx}`}
                              className={`p-1.5 rounded-md border text-[10px] font-semibold text-center leading-tight flex items-center justify-center min-h-[36px] ${cls}`}
                            >
                              {acc.label}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Standard 7-Step Incoterms 2020 Reference Track */}
          <div className="pt-2 overflow-x-auto">
            <div className="text-xs font-bold mb-2">
              {isVi
                ? `Thang chuẩn 7 chặng Incoterms 2020 (${rule.code})`
                : `Standard 7-Stage Incoterms 2020 Reference Track (${rule.code})`}
            </div>
            <div className="min-w-[740px] space-y-2.5">
              <div className="grid grid-cols-7 gap-2 text-center">
                {INCOTERM_CHAIN_NODES.map((label, idx) => (
                  <div
                    key={label}
                    className={`p-2 rounded-lg border text-[11px] font-semibold ${
                      idx === rule.riskTransferNodeIndex || idx === rule.costTransferNodeIndex
                        ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#E99A43] dark:text-[#17232E] dark:border-[#E99A43]'
                        : 'lw-surface border-[var(--border-subtle)]'
                    }`}
                  >
                    {chainLabel(label)}
                  </div>
                ))}
              </div>
              {visibleLayers.cost && (
                <div className="grid grid-cols-7 gap-2">
                  {INCOTERM_CHAIN_NODES.map((_, idx) => {
                    const sellerPays = idx < rule.costTransferNodeIndex;
                    const boundary = idx === rule.costTransferNodeIndex;
                    return (
                      <div
                        key={`std-cost-${idx}`}
                        className={`h-7 rounded-md flex items-center justify-center text-[10px] font-semibold ${
                          boundary
                            ? 'bg-[#17232E] text-white ring-2 ring-[#168A8A] dark:bg-[#168A8A] dark:ring-white'
                            : sellerPays
                            ? 'bg-[#168A8A]/90 text-white'
                            : 'bg-[#E99A43]/90 text-[#17232E]'
                        }`}
                      >
                        {boundary
                          ? isVi
                            ? 'ĐIỂM CHI PHÍ'
                            : 'COST TRANSFER'
                          : sellerPays
                          ? isVi
                            ? 'Người bán trả'
                            : 'Seller Pays'
                          : isVi
                          ? 'Người mua trả'
                          : 'Buyer Pays'}
                      </div>
                    );
                  })}
                </div>
              )}
              {visibleLayers.risk && (
                <div className="grid grid-cols-7 gap-2">
                  {INCOTERM_CHAIN_NODES.map((_, idx) => {
                    const sellerRisk = idx < rule.riskTransferNodeIndex;
                    const boundary = idx === rule.riskTransferNodeIndex;
                    return (
                      <div
                        key={`std-risk-${idx}`}
                        className={`h-7 rounded-md flex items-center justify-center text-[10px] font-semibold ${
                          boundary
                            ? 'bg-[#D9534D] text-white ring-2 ring-[#E99A43]'
                            : sellerRisk
                            ? 'bg-[#45A56A] text-white'
                            : 'bg-[#526575]/25 text-[#17232E] dark:bg-[#263746] dark:text-[#A9B7C2]'
                        }`}
                      >
                        {boundary
                          ? isVi
                            ? 'ĐIỂM RỦI RO'
                            : 'RISK TRANSFER'
                          : sellerRisk
                          ? isVi
                            ? 'RR Người bán'
                            : 'Seller Risk'
                          : isVi
                          ? 'RR Người mua'
                          : 'Buyer Risk'}
                      </div>
                    );
                  })}
                </div>
              )}
              {visibleLayers.emissions && (
                <div className="grid grid-cols-7 gap-2">
                  {INCOTERM_CHAIN_NODES.map((_, idx) => {
                    const acc = getIncotermEmissionsAccountability(rule.code, idx, isVi);
                    const cls =
                      acc.owner === 'seller'
                        ? 'bg-[#3E9B63]/18 text-[#1D5432] dark:text-[#9BE2B5] border-[#3E9B63]/50'
                        : acc.owner === 'shared'
                        ? 'bg-[#168A8A]/18 text-[#168A8A] dark:text-[#4AD1D1] border-[#168A8A]/50'
                        : 'bg-[#E99A43]/18 text-[#8D4E10] dark:text-[#F6C486] border-[#E99A43]/50';
                    return (
                      <div
                        key={`std-em-${idx}`}
                        className={`min-h-[32px] px-1 rounded-md border flex items-center justify-center text-[10px] font-semibold text-center leading-tight ${cls}`}
                      >
                        {acc.label}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Layer Notes & Additional Document / Info / Payment Tabs */}
          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {[...primaryLayers, ...extraLayers].map((layer) => (
                <button
                  key={layer.id}
                  onClick={() => setActiveNoteTab(layer.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    activeNoteTab === layer.id
                      ? 'bg-[#168A8A]/15 text-[#168A8A] dark:text-[#4AD1D1] border-[#168A8A] font-semibold'
                      : 'lw-surface lw-muted border-transparent hover:border-[#168A8A]/50'
                  }`}
                >
                  {layer.label}
                </button>
              ))}
            </div>
            <div className="p-4 rounded-xl lw-surface border text-sm">
              <span className="font-semibold text-[#168A8A] dark:text-[#4AD1D1]">
                {[...primaryLayers, ...extraLayers].find((l) => l.id === activeNoteTab)?.label}{' '}
                {isVi ? 'Phân tích:' : 'Insight:'}{' '}
              </span>
              {rule.layerNotes[activeNoteTab]}
            </div>
          </div>

          {/* Traditional vs. Green Logistics Comparison Toggle Panel */}
          {activeShipment && greenComparison && (
            <div className="p-4 rounded-xl lw-surface border space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-bold flex items-center gap-1.5 text-[#226B41] dark:text-[#6EE7A8]">
                    <Leaf className="w-4 h-4 text-[#3E9B63]" />
                    <span>{t.flowLab.greenCompareTitle}</span>
                  </h3>
                  <p className="text-[11px] lw-muted mt-0.5">
                    {activeShipment.id} · {activeShipment.weightKg.toLocaleString()} kg ·{' '}
                    {activeShipment.transportMode.toUpperCase()}
                  </p>
                </div>
                <button
                  onClick={toggleGreenMode}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    greenMode
                      ? 'bg-[#3E9B63] text-white border-[#3E9B63]'
                      : 'lw-panel lw-muted border-[var(--border-subtle)] hover:border-[#3E9B63]'
                  }`}
                >
                  <Leaf className="w-3.5 h-3.5" />
                  <span>
                    {greenMode
                      ? t.flowLab.greenModeActive
                      : isVi
                      ? 'Bật Chế độ Xanh trên Thế giới 3D'
                      : 'Enable Green Mode in 3D World'}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div
                  className={`p-3 rounded-lg border ${
                    !greenMode
                      ? 'lw-panel border-[#D98A3C]/60'
                      : 'lw-panel border-[var(--border-subtle)] opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold mb-2">
                    <span>{isVi ? 'Vận hành Truyền thống' : 'Traditional Logistics'}</span>
                    {!greenMode && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#D98A3C]/18 text-[#9E5B13] dark:text-[#F4B467]">
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                    <div className="p-2 rounded lw-surface">
                      <div className="text-[10px] lw-muted">{isVi ? 'Chi phí' : 'Cost'}</div>
                      <div className="font-mono font-bold tabular-nums">
                        ${greenComparison.traditional.costUsd.toLocaleString()}
                      </div>
                    </div>
                    <div className="p-2 rounded lw-surface">
                      <div className="text-[10px] lw-muted">{isVi ? 'Thời gian' : 'Transit'}</div>
                      <div className="font-mono font-bold tabular-nums">
                        {greenComparison.traditional.transitDays}d
                      </div>
                    </div>
                    <div className="p-2 rounded lw-surface">
                      <div className="text-[10px] lw-muted">{isVi ? 'Năng lượng' : 'Energy'}</div>
                      <div className="font-mono font-bold tabular-nums">
                        {greenComparison.traditional.energyMJ.toLocaleString()} MJ
                      </div>
                    </div>
                    <div className="p-2 rounded lw-surface">
                      <div className="text-[10px] lw-muted">CO₂e</div>
                      <div className="font-mono font-bold tabular-nums">
                        {greenComparison.traditional.carbonKgCO2e.toLocaleString()} kg
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  className={`p-3 rounded-lg border ${
                    greenMode
                      ? 'bg-[#3E9B63]/12 border-[#3E9B63]'
                      : 'lw-panel border-[var(--border-subtle)]'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold mb-2 text-[#226B41] dark:text-[#6EE7A8]">
                    <span className="flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" />
                      <span>
                        {t.world.greenModeLabel}
                      </span>
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#3E9B63] text-white">
                      -{greenComparison.co2SavedPercent}% CO₂e
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                    <div className="p-2 rounded lw-surface">
                      <div className="text-[10px] lw-muted">{isVi ? 'Chi phí' : 'Cost'}</div>
                      <div className="font-mono font-bold tabular-nums">
                        ${greenComparison.green.costUsd.toLocaleString()}
                      </div>
                    </div>
                    <div className="p-2 rounded lw-surface">
                      <div className="text-[10px] lw-muted">{isVi ? 'Thời gian' : 'Transit'}</div>
                      <div className="font-mono font-bold tabular-nums">
                        {greenComparison.green.transitDays}d
                      </div>
                    </div>
                    <div className="p-2 rounded lw-surface">
                      <div className="text-[10px] lw-muted">{isVi ? 'Năng lượng' : 'Energy'}</div>
                      <div className="font-mono font-bold tabular-nums text-[#3E9B63] dark:text-[#6EE7A8]">
                        {greenComparison.green.energyMJ.toLocaleString()} MJ
                      </div>
                    </div>
                    <div className="p-2 rounded lw-surface">
                      <div className="text-[10px] lw-muted">CO₂e</div>
                      <div className="font-mono font-bold tabular-nums text-[#3E9B63] dark:text-[#6EE7A8]">
                        {greenComparison.green.carbonKgCO2e.toLocaleString()} kg
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Structured Reference Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg lw-surface border">
              <div className="text-[10px] font-semibold uppercase lw-muted">
                {t.flowLab.deliveryPoint}
              </div>
              <div className="font-semibold mt-1">{rule.deliveryPoint}</div>
            </div>
            <div className="p-3 rounded-lg lw-surface border">
              <div className="text-[10px] font-semibold uppercase lw-muted">
                {isVi ? 'Vận tải chính' : 'Main Transport'}
              </div>
              <div className="font-semibold mt-1">
                {isVi ? 'Thu xếp bởi ' : 'Arranged by '}
                {partyLabel(rule.transportResponsibility)}
              </div>
            </div>
            <div className="p-3 rounded-lg lw-surface border">
              <div className="text-[10px] font-semibold uppercase lw-muted">
                {isVi ? 'Thủ tục Hải quan' : 'Clearances'}
              </div>
              <div className="font-semibold mt-1">
                XK: {partyLabel(rule.exportClearance)} <ArrowRight className="inline w-3 h-3" /> NK:{' '}
                {partyLabel(rule.importClearance)}
              </div>
            </div>
            <div className="p-3 rounded-lg lw-surface border">
              <div className="text-[10px] font-semibold uppercase lw-muted">
                {t.flowLab.insurance}
              </div>
              <div className="font-semibold mt-1">{rule.insuranceObligation}</div>
            </div>
          </div>

          {/* Seller Obligations vs Buyer Obligations vs Common Mistakes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2 text-xs">
            <div className="p-4 rounded-xl lw-surface border">
              <h3 className="font-bold mb-2">{t.flowLab.sellerCol}</h3>
              <ul className="space-y-1.5 lw-muted">
                {rule.sellerResponsibilities.map((s) => (
                  <li key={s}>• {s}</li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-xl lw-surface border">
              <h3 className="font-bold mb-2">{t.flowLab.buyerCol}</h3>
              <ul className="space-y-1.5 lw-muted">
                {rule.buyerResponsibilities.map((b) => (
                  <li key={b}>• {b}</li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-xl bg-[#E99A43]/12 border border-[#E99A43]/45">
              <h3 className="font-bold text-[#9A5B1A] dark:text-[#F6C486] mb-2 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{t.flowLab.mistakes}</span>
              </h3>
              <ul className="space-y-1.5 text-[#7A4510] dark:text-[#F4D3A1]">
                {rule.commonMistakes.map((m) => (
                  <li key={m}>• {m}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interactive Stage & Core Questions */}
          <div className="pt-5 border-t border-[var(--border-subtle)] space-y-5">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#168A8A]" />
              <span>
                {t.flowLab.checkpointTitle} ({rule.code})
              </span>
            </h3>

            {[
              {
                key: `incoterm_${rule.code}_core`,
                stageTitle: `${isVi ? 'Kiểm tra trọng tâm' : 'Critical Rule Check'} · ${chainLabel(
                  INCOTERM_CHAIN_NODES[rule.riskTransferNodeIndex]
                )}`,
                question: rule.checkpoint.question,
                options: rule.checkpoint.options,
                correctIndex: rule.checkpoint.correctIndex,
                explanation: rule.checkpoint.explanation,
              },
              ...(rule.stageCheckpoints ?? []).map((sc, i) => ({
                key: `incoterm_${rule.code}_stage_${i}`,
                stageTitle: `${isVi ? 'Tình huống Chặng' : 'Stage Question'} · ${sc.stageName}`,
                question: sc.question,
                options: sc.options,
                correctIndex: sc.correctIndex,
                explanation: sc.explanation,
              })),
            ].map((q) => {
              const picked = checkpointAnswer[q.key];
              return (
                <div
                  key={q.key}
                  className="p-4 rounded-xl lw-surface border space-y-3"
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-[#168A8A] dark:text-[#4AD1D1]">
                    {q.stageTitle} (+70 XP)
                  </div>
                  <p className="text-sm font-medium">{q.question}</p>
                  <div className="space-y-2">
                    {q.options.map((opt, idx) => {
                      const isCorrect = idx === q.correctIndex;
                      let cls =
                        'lw-panel border-[var(--border-subtle)] hover:border-[#168A8A]';
                      if (picked !== undefined) {
                        if (isCorrect)
                          cls =
                            'bg-[#45A56A]/18 border-[#45A56A] text-[#1D5432] dark:text-[#9BE2B5]';
                        else if (picked === idx)
                          cls =
                            'bg-[#D9534D]/15 border-[#D9534D] text-[#7D2B1F] dark:text-[#F4A6A3]';
                      }
                      return (
                        <button
                          key={opt}
                          onClick={() =>
                            handleQuestionAnswer(
                              q.key,
                              idx,
                              q.correctIndex,
                              `Answered ${rule.code} (${q.stageTitle})`
                            )
                          }
                          className={`w-full text-left px-4 py-2.5 rounded-lg border text-xs font-medium flex items-center justify-between gap-2 transition-colors ${cls}`}
                        >
                          <span>{opt}</span>
                          {picked !== undefined && isCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-[#45A56A] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {picked !== undefined && (
                    <div
                      className={`p-3.5 rounded-lg text-xs border ${
                        picked === q.correctIndex
                          ? 'bg-[#168A8A]/12 border-[#168A8A]/45'
                          : 'bg-[#E99A43]/15 border-[#E99A43]/60'
                      }`}
                    >
                      <strong>
                        {picked === q.correctIndex
                          ? isVi
                            ? 'Giải thích chính xác: '
                            : 'Correct Reasoning: '
                          : isVi
                          ? 'Phân tích đáp án đúng: '
                          : 'Why Another Answer Applies: '}
                      </strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
