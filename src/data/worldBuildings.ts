import * as THREE from 'three';
import {
  BuildingData,
  BuildingId,
  DistrictSide,
  RouteSegment,
  TransportMode,
} from '../types/logistics';
import { DISTRICT_OFFSETS } from '../world/cameraConfig';

export const WORLD_BUILDINGS: BuildingData[] = [
  {
    id: 'supplier',
    name: 'Raw Material Supplier',
    shortName: 'Supplier',
    district: 'industrial',
    districtLabel: 'Industrial District',
    position: [-24, 0, -16],
    size: [6, 3.5, 5],
    accentColor: '#A5BD91',
    functionSummary: 'Sources, grades, and dispatches primary industrial inputs, polymers, and component sub-assemblies.',
    supplyChainRole: 'Upstream origin node where raw materials enter the supply chain and trigger purchase order fulfillment.',
    stakeholders: ['Raw Material Vendor', 'Procurement Officer', 'Quality Inspector'],
    cargoFlows: {
      inbound: ['Mineral ores & base resins', 'Sub-tier component lots'],
      outbound: ['Bulk raw material pallets to Factory'],
    },
    documents: ['Purchase Order (PO)', 'Material Safety Data Sheet (MSDS)', 'Mill Test Certificate'],
    equipment: ['Storage silos', 'Weighbridge', 'Bulk tipper trucks'],
    relatedKnowledgeId: 'k_supplier_sourcing',
    relatedIncidentId: 'inc_supplier_delay',
    relatedMissionId: 'mission_fob_export',
  },
  {
    id: 'factory',
    name: 'Manufacturing Plant',
    shortName: 'Factory',
    district: 'industrial',
    districtLabel: 'Industrial District',
    position: [-16, 0, -16],
    size: [7, 4.5, 6],
    accentColor: '#E8B46A',
    functionSummary: 'Transforms raw materials and sub-assemblies into finished commercial goods ready for export or domestic distribution.',
    supplyChainRole: 'Value-adding production hub determining cargo readiness dates, batch serialization, and lead times.',
    stakeholders: ['Exporter / Manufacturer', 'Production Planner', 'QC Engineer'],
    cargoFlows: {
      inbound: ['Raw materials from Supplier'],
      outbound: ['Finished goods batches to Packaging Hub'],
    },
    documents: ['Manufacturing Work Order', 'Quality Inspection Report', 'Cargo Readiness Notice'],
    equipment: ['Automated assembly lines', 'Overhead bridge crane', 'Industrial conveyors'],
    relatedKnowledgeId: 'k_production_leadtime',
    relatedIncidentId: 'inc_cold_chain',
    relatedMissionId: 'mission_fob_export',
  },
  {
    id: 'packaging',
    name: 'Packaging & Consolidation',
    shortName: 'Packaging',
    district: 'industrial',
    districtLabel: 'Industrial District',
    position: [-16, 0, -8],
    size: [5.5, 3, 5],
    accentColor: '#E8B46A',
    functionSummary: 'Applies export-grade cartoning, ISPM-15 palletization, barcoding, and protective shrink-wrapping.',
    supplyChainRole: 'Bridges manufacturing output with transport-ready unit loads, determining final gross weight and CBM volume.',
    stakeholders: ['Packaging Supervisor', 'Export Coordinator'],
    cargoFlows: {
      inbound: ['Unpacked finished goods from Factory'],
      outbound: ['Palletized & labeled export cartons to Warehouse'],
    },
    documents: ['Packing List', 'Shipping Marks Specification', 'ISPM-15 Fumigation Certificate'],
    equipment: ['Palletizers', 'Stretch-wrap machines', 'Barcode label printers'],
    relatedKnowledgeId: 'k_packaging_unitload',
    relatedIncidentId: 'inc_cargo_damage',
  },
  {
    id: 'warehouse',
    name: 'Export Warehouse',
    shortName: 'Warehouse',
    district: 'warehouse',
    districtLabel: 'Warehouse District',
    position: [-6, 0, -14],
    size: [7, 3.8, 6],
    accentColor: '#77B8BE',
    functionSummary: 'Performs receiving, put-away, WMS inventory tracking (FIFO/FEFO), order picking, and container stuffing.',
    supplyChainRole: 'Buffers supply-demand timing differences and stages verified cargo for carrier pickup or EXW/FCA handover.',
    stakeholders: ['Warehouse Operator', 'Inventory Controller', 'Freight Forwarder'],
    cargoFlows: {
      inbound: ['Export pallets from Packaging Hub'],
      outbound: ['Stuffed containers & loaded trailers to Truck/Rail Terminal'],
    },
    documents: ['Warehouse Receipt', 'Pick & Pack List', 'Container Load Plan'],
    equipment: ['Counterbalance forklift', 'Reach truck', 'Pallet jack', 'WMS scanners'],
    relatedKnowledgeId: 'k_warehouse_ops',
    relatedIncidentId: 'inc_stock_discrepancy',
    relatedMissionId: 'mission_fob_export',
  },
  {
    id: 'distribution',
    name: 'Regional Distribution Center',
    shortName: 'Dist. Center',
    district: 'warehouse',
    districtLabel: 'Warehouse District',
    position: [4, 0, -14],
    size: [6.8, 3.5, 5.5],
    accentColor: '#77B8BE',
    functionSummary: 'High-throughput cross-docking and regional break-bulk facility sorting bulk freight into store/hub routes.',
    supplyChainRole: 'Consolidates inbound trunk shipments and de-consolidates freight for regional last-mile routing.',
    stakeholders: ['DC Manager', 'Routing Planner', 'Carrier Dispatcher'],
    cargoFlows: {
      inbound: ['Cleared import containers', 'Linehaul dry vans'],
      outbound: ['Sorted regional loads to Fulfillment & Retail'],
    },
    documents: ['Cross-Dock Manifest', 'Inland Bill of Lading', 'Dispatch Schedule'],
    equipment: ['Conveyor sorters', 'Dock levelers', 'Electric stackers'],
    relatedKnowledgeId: 'k_warehouse_ops',
  },
  {
    id: 'fulfillment',
    name: 'E-Commerce Fulfillment Hub',
    shortName: 'Fulfillment',
    district: 'warehouse',
    districtLabel: 'Warehouse District',
    position: [13, 0, -14],
    size: [6.5, 3.6, 5.5],
    accentColor: '#E8B46A',
    functionSummary: 'Automated piece-picking, parcel sorting, and direct-to-consumer shipping facility for online orders.',
    supplyChainRole: 'Executes rapid B2C order fulfillment under tight SLA cut-offs and peak-season surges.',
    stakeholders: ['E-Commerce Seller', 'Marketplace Ops', 'Parcel Carrier'],
    cargoFlows: {
      inbound: ['Replenishment stock from Distribution Center'],
      outbound: ['Individual customer parcels via Delivery Vans'],
    },
    documents: ['Order Packing Slip', 'Courier Airway/Parcel Label', 'Return Authorization'],
    equipment: ['AMRs (Autonomous Mobile Robots)', 'AGVs', 'Automated parcel chutes'],
    relatedKnowledgeId: 'k_ecommerce_fulfillment',
    relatedIncidentId: 'inc_order_surge',
    relatedMissionId: 'mission_ddp_ecommerce',
  },
  {
    id: 'truck_terminal',
    name: 'Inland Truck Terminal',
    shortName: 'Truck Depot',
    district: 'transport',
    districtLabel: 'Transport District',
    position: [-8, 0, -2],
    size: [6.5, 2.8, 5.5],
    accentColor: '#4B8DA6',
    functionSummary: 'Dispatches tractor units, 20ft/40ft container chassis, dry vans, and temperature-controlled reefers.',
    supplyChainRole: 'Provides flexible drayage between inland factories/warehouses and seaports, rail ramps, or airports.',
    stakeholders: ['Trucking Company', 'Fleet Dispatcher', 'Drayage Driver'],
    cargoFlows: {
      inbound: ['Empty container chassis', 'Export/import drayage orders'],
      outbound: ['Containerized road freight to Seaport, Rail, or Airport'],
    },
    documents: ['CMR / Truck Waybill', 'Equipment Interchange Receipt (EIR)', 'Gate Pass'],
    equipment: ['Tractor units', '20ft & 40ft container chassis', 'Reefer trucks', 'Flatbeds'],
    relatedKnowledgeId: 'k_road_rail_transport',
    relatedIncidentId: 'inc_truck_breakdown',
  },
  {
    id: 'rail_terminal',
    name: 'Intermodal Rail Terminal',
    shortName: 'Rail Terminal',
    district: 'transport',
    districtLabel: 'Transport District',
    position: [-18, 0, 5],
    size: [8, 3.2, 5.5],
    accentColor: '#414C59',
    functionSummary: 'Transfers ISO containers between road chassis and double-stack or flat rail wagons for long-haul inland transit.',
    supplyChainRole: 'Reduces inland carbon footprint and per-TEU linehaul cost on high-volume port-to-hinterland corridors.',
    stakeholders: ['Rail Operator', 'Intermodal Ramp Manager', 'Freight Forwarder'],
    cargoFlows: {
      inbound: ['Container trucks from Industrial & Warehouse districts'],
      outbound: ['Block container trains direct to Port CY'],
    },
    documents: ['Rail Consignment Note (CIM)', 'Train Consist List', 'Intermodal Transfer Order'],
    equipment: ['Rail-mounted gantry crane', 'Container flat wagons', 'Locomotive'],
    relatedKnowledgeId: 'k_road_rail_transport',
  },
  {
    id: 'container_yard',
    name: 'Container Yard (CY)',
    shortName: 'Container Yard',
    district: 'port',
    districtLabel: 'Port District',
    position: [-4, 0, 10],
    size: [8.5, 3, 6.5],
    accentColor: '#E8B46A',
    functionSummary: 'Stages laden and empty 20\' GP, 40\' GP, 40\' HC, and Reefer containers awaiting vessel loading or gate-out.',
    supplyChainRole: 'Manages yard slot planning, reefer power monitoring, and free-time clocks before demurrage accrues.',
    stakeholders: ['Terminal Operator', 'Shipping Line', 'Yard Planner'],
    cargoFlows: {
      inbound: ['Cleared export containers from Customs Gate'],
      outbound: ['Staged containers moved to Seaport Berth'],
    },
    documents: ['Equipment Interchange Receipt (EIR)', 'Container Yard Gate-In Slip', 'VGM Declaration'],
    equipment: ['Reach stackers', 'Rubber-tired gantry (RTG)', 'Reefer power racks'],
    relatedKnowledgeId: 'k_port_terminal',
    relatedIncidentId: 'inc_container_shortage',
  },
  {
    id: 'seaport',
    name: 'Deep-Sea Container Port',
    shortName: 'Seaport',
    district: 'port',
    districtLabel: 'Port District',
    position: [7, 0, 14],
    size: [10, 6.5, 7],
    accentColor: '#4B8DA6',
    functionSummary: 'Operates deep-water berths and Ship-to-Shore (STS) gantry cranes loading container vessels for ocean transit.',
    supplyChainRole: 'Critical maritime gateway where FOB/FAS/CIF risk and carrier custody transitions occur.',
    stakeholders: ['Port Authority', 'Shipping Line', 'Stevedores', 'Vessel Master'],
    cargoFlows: {
      inbound: ['Laden export containers from CY'],
      outbound: ['Ocean freight aboard Container Ships'],
    },
    documents: ['Bill of Lading (B/L)', 'Mate’s Receipt', 'Bay Plan / Stowage Plan', 'Sea Waybill'],
    equipment: ['Ship-to-Shore (STS) Gantry Cranes', 'Terminal tractors', 'Container Ships'],
    relatedKnowledgeId: 'k_port_terminal',
    relatedIncidentId: 'inc_port_congestion',
    relatedMissionId: 'mission_fob_export',
  },
  {
    id: 'airport',
    name: 'Air Cargo Terminal',
    shortName: 'Air Cargo',
    district: 'air_cargo',
    districtLabel: 'Air Cargo District',
    position: [18, 0, 0],
    size: [9, 4.5, 8],
    accentColor: '#77B8BE',
    functionSummary: 'Builds Unit Load Devices (ULDs), screens air freight security, and loads dedicated freighters & belly cargo.',
    supplyChainRole: 'Provides high-speed global transit for time-critical, high-value, or cold-chain pharmaceutical shipments.',
    stakeholders: ['Air Carrier', 'Ground Handling Agent', 'IATA Cargo Agent'],
    cargoFlows: {
      inbound: ['Urgent palletized freight & temperature-controlled cargo'],
      outbound: ['ULD-loaded Cargo Aircraft'],
    },
    documents: ['Master Air Waybill (MAWB)', 'House Air Waybill (HAWB)', 'Dangerous Goods Declaration'],
    equipment: ['Dedicated Freighter Aircraft', 'ULD dollies', 'Main-deck loader'],
    relatedKnowledgeId: 'k_air_cargo',
    relatedIncidentId: 'inc_cold_chain',
    relatedMissionId: 'mission_air_urgent',
  },
  {
    id: 'freight_forwarder',
    name: 'Freight Forwarder HQ',
    shortName: 'Forwarder',
    district: 'trade_business',
    districtLabel: 'Trade & Business District',
    position: [2, 0, -4],
    size: [5, 5.2, 4.5],
    accentColor: '#77B8BE',
    functionSummary: 'Architects end-to-end multimodal routes, books carrier space, consolidates LCL freight, and coordinates documents.',
    supplyChainRole: 'Acts as the logistics orchestrator linking exporters, importers, carriers, and customs brokers.',
    stakeholders: ['Freight Forwarder', 'Export/Import Coordinator', 'Carrier Account Rep'],
    cargoFlows: {
      inbound: ['Booking requests & Shipping Instructions'],
      outbound: ['Confirmed Bookings, House B/L, Arrival Notices'],
    },
    documents: ['Booking Confirmation', 'Shipping Instructions (SI)', 'House Bill of Lading', 'Arrival Notice'],
    equipment: ['TMS (Transport Management System)', 'EDI tracking hub'],
    relatedKnowledgeId: 'k_freight_forwarding',
    relatedMissionId: 'mission_fob_export',
  },
  {
    id: 'bank',
    name: 'Trade Finance Bank',
    shortName: 'Trade Bank',
    district: 'trade_business',
    districtLabel: 'Trade & Business District',
    position: [9, 0, -4],
    size: [4.8, 4.4, 4.2],
    accentColor: '#414C59',
    functionSummary: 'Issues and examines Letters of Credit (L/C), Documentary Collections, and international wire settlements.',
    supplyChainRole: 'Mitigates payment and counterparty risk between cross-border buyers and sellers via document compliance.',
    stakeholders: ['Issuing Bank', 'Advising/Negotiating Bank', 'Exporter', 'Importer'],
    cargoFlows: {
      inbound: ['Shipping & commercial document sets for L/C negotiation'],
      outbound: ['Payment release & endorsed title documents'],
    },
    documents: ['Letter of Credit (MT700)', 'Bill of Exchange (Draft)', 'Full Set Original B/L'],
    equipment: ['SWIFT Trade Messaging', 'Document Compliance Desk'],
    relatedKnowledgeId: 'k_trade_finance',
    relatedIncidentId: 'inc_lc_discrepancy',
  },
  {
    id: 'insurance',
    name: 'Marine & Cargo Insurance',
    shortName: 'Insurance',
    district: 'trade_business',
    districtLabel: 'Trade & Business District',
    position: [9, 0, 3],
    size: [4.5, 3.6, 4],
    accentColor: '#A5BD91',
    functionSummary: 'Underwrites Institute Cargo Clauses (A, B, C) policies protecting goods against transit loss or damage.',
    supplyChainRole: 'Required by the seller under CIF and CIP Incoterms to protect the buyer after risk transfers at origin.',
    stakeholders: ['Marine Underwriter', 'Claims Adjuster', 'Insured Party'],
    cargoFlows: {
      inbound: ['Cargo value declarations & route risk assessments'],
      outbound: ['Endorsed Insurance Certificates & claim settlements'],
    },
    documents: ['Marine Insurance Policy', 'Insurance Certificate', 'Surveyor Damage Report'],
    equipment: ['Risk actuarial desk', 'Cargo surveyor dispatch'],
    relatedKnowledgeId: 'k_cargo_insurance',
  },
  {
    id: 'customs',
    name: 'Customs & Inspection Station',
    shortName: 'Customs',
    district: 'regulatory',
    districtLabel: 'Regulatory District',
    position: [2, 0, 4],
    size: [6, 3.4, 5],
    accentColor: '#D98A3C',
    functionSummary: 'Verifies HS tariff classification, customs valuation, origin rules, physical x-ray scans, and duty collection.',
    supplyChainRole: 'Controls legal export/import clearance; missing documents or wrong HS codes trigger immediate cargo holds.',
    stakeholders: ['Customs Officer', 'Licensed Customs Broker', 'Importer/Exporter of Record'],
    cargoFlows: {
      inbound: ['Export/Import declarations & containers selected for inspection'],
      outbound: ['Customs-released freight cleared for vessel loading or delivery'],
    },
    documents: ['Customs Declaration (SAD)', 'Commercial Invoice', 'Certificate of Origin', 'Customs Release'],
    equipment: ['Container X-Ray gantry', 'Inspection bay', 'Radiation portal'],
    relatedKnowledgeId: 'k_customs_clearance',
    relatedIncidentId: 'inc_customs_hold',
  },
  {
    id: 'importer',
    name: 'Buyer / Importer Hub',
    shortName: 'Importer',
    district: 'destination',
    districtLabel: 'Destination District',
    position: [22, 0, 12],
    size: [6.8, 3.6, 5.5],
    accentColor: '#77B8BE',
    functionSummary: 'Receives cleared international shipments, verifies seal integrity, reconciles quantities, and intakes inventory.',
    supplyChainRole: 'Destination buyer facility completing import logistics and releasing payment/POD confirmation.',
    stakeholders: ['Importer / Buyer', 'Receiving Manager', 'Customs Broker'],
    cargoFlows: {
      inbound: ['Released ocean/air containers after import clearance'],
      outbound: ['Stocked inventory to Retail & Regional buyers'],
    },
    documents: ['Delivery Order (D/O)', 'Arrival Notice', 'Receiving Discrepancy Report'],
    equipment: ['Receiving dock levelers', 'Forklifts', 'Quality audit station'],
    relatedKnowledgeId: 'k_import_receiving',
  },
  {
    id: 'retail',
    name: 'Retail & Last-Mile Hub',
    shortName: 'Retail & Customer',
    district: 'destination',
    districtLabel: 'Destination District',
    position: [23, 0, -9],
    size: [6, 3.2, 5],
    accentColor: '#A5BD91',
    functionSummary: 'Final storefront and last-mile delivery hub handing products directly to end customers with Proof of Delivery.',
    supplyChainRole: 'Terminal node of the supply chain measuring OTIF (On-Time In-Full) customer satisfaction.',
    stakeholders: ['Retailer', 'Last-Mile Courier', 'End Customer'],
    cargoFlows: {
      inbound: ['Replenishment cartons & e-commerce parcels'],
      outbound: ['Final customer handoff'],
    },
    documents: ['Proof of Delivery (POD)', 'Customer Receipt', 'Last-Mile Manifest'],
    equipment: ['Electric delivery vans', 'Parcel lockers', 'POS terminals'],
    relatedKnowledgeId: 'k_ecommerce_fulfillment',
    relatedMissionId: 'mission_ddp_ecommerce',
  },
];

export const BUILDING_MAP: Record<BuildingId, BuildingData> = WORLD_BUILDINGS.reduce(
  (acc, b) => {
    acc[b.id] = b;
    return acc;
  },
  {} as Record<BuildingId, BuildingData>
);

type RoadNodeId =
  | 'r_sup'
  | 'r_fac'
  | 'r_wh_n'
  | 'r_dist_n'
  | 'r_ful_n'
  | 'r_pen_n'
  | 'r_pkg'
  | 'r_wh_m'
  | 'r_mid_c'
  | 'r_mid_e'
  | 'r_w_t'
  | 'r_trk'
  | 'r_fwd'
  | 'r_e_t'
  | 'r_rail_r'
  | 'r_w_c'
  | 'r_cus'
  | 'r_ins'
  | 'r_cy_w'
  | 'r_cy'
  | 'r_port_j'
  | 'r_port'
  | 'r_imp_j'
  | 'r_ret'
  | 'r_imp';

const ROAD_COORDS: Record<RoadNodeId, [number, number, number]> = {
  r_sup: [-24, 0.22, -16],
  r_fac: [-16, 0.22, -16],
  r_wh_n: [-8, 0.22, -16],
  r_dist_n: [2, 0.22, -16],
  r_ful_n: [13, 0.22, -16],
  r_pen_n: [22, 0.22, -16],
  r_pkg: [-16, 0.22, -8],
  r_wh_m: [-8, 0.22, -8],
  r_mid_c: [2, 0.22, -8],
  r_mid_e: [13, 0.22, -8],
  r_w_t: [-16, 0.22, -2],
  r_trk: [-8, 0.22, -2],
  r_fwd: [2, 0.22, -2],
  r_e_t: [13, 0.22, -2],
  r_rail_r: [-16, 0.22, 4],
  r_w_c: [-8, 0.22, 4],
  r_cus: [2, 0.22, 4],
  r_ins: [13, 0.22, 4],
  r_cy_w: [-8, 0.22, 10],
  r_cy: [-4, 0.22, 10],
  r_port_j: [2, 0.22, 10],
  r_port: [2, 0.22, 12],
  r_imp_j: [22, 0.22, 10],
  r_ret: [22, 0.22, -9],
  r_imp: [22, 0.22, 12],
};

const ROAD_EDGES: Record<RoadNodeId, RoadNodeId[]> = {
  r_sup: ['r_fac'],
  r_fac: ['r_sup', 'r_wh_n', 'r_pkg'],
  r_wh_n: ['r_fac', 'r_dist_n', 'r_wh_m'],
  r_dist_n: ['r_wh_n', 'r_ful_n', 'r_mid_c'],
  r_ful_n: ['r_dist_n', 'r_pen_n', 'r_mid_e'],
  r_pen_n: ['r_ful_n', 'r_ret'],
  r_pkg: ['r_fac', 'r_wh_m', 'r_w_t'],
  r_wh_m: ['r_pkg', 'r_wh_n', 'r_mid_c', 'r_trk'],
  r_mid_c: ['r_wh_m', 'r_dist_n', 'r_mid_e', 'r_fwd'],
  r_mid_e: ['r_mid_c', 'r_ful_n', 'r_e_t'],
  r_w_t: ['r_pkg', 'r_trk', 'r_rail_r'],
  r_trk: ['r_w_t', 'r_wh_m', 'r_fwd', 'r_w_c'],
  r_fwd: ['r_trk', 'r_mid_c', 'r_e_t', 'r_cus'],
  r_e_t: ['r_fwd', 'r_mid_e', 'r_ins'],
  r_rail_r: ['r_w_t', 'r_w_c'],
  r_w_c: ['r_rail_r', 'r_trk', 'r_cus', 'r_cy_w'],
  r_cus: ['r_w_c', 'r_fwd', 'r_ins', 'r_port_j'],
  r_ins: ['r_cus', 'r_e_t'],
  r_cy_w: ['r_w_c', 'r_cy'],
  r_cy: ['r_cy_w', 'r_port_j'],
  r_port_j: ['r_cy', 'r_cus', 'r_port', 'r_imp_j'],
  r_port: ['r_port_j'],
  r_imp_j: ['r_port_j', 'r_imp'],
  r_ret: ['r_pen_n', 'r_imp'],
  r_imp: ['r_imp_j', 'r_ret'],
};

const BUILDING_ROAD_ENTRY: Record<
  BuildingId,
  { roadNode: RoadNodeId; gatePoint: [number, number, number] }
> = {
  supplier: { roadNode: 'r_sup', gatePoint: [-24, 0.22, -16] },
  factory: { roadNode: 'r_fac', gatePoint: [-16, 0.22, -16] },
  packaging: { roadNode: 'r_pkg', gatePoint: [-16, 0.22, -8] },
  warehouse: { roadNode: 'r_wh_n', gatePoint: [-6, 0.22, -16] },
  distribution: { roadNode: 'r_dist_n', gatePoint: [4, 0.22, -16] },
  fulfillment: { roadNode: 'r_ful_n', gatePoint: [13, 0.22, -16] },
  truck_terminal: { roadNode: 'r_trk', gatePoint: [-8, 0.22, -2] },
  rail_terminal: { roadNode: 'r_rail_r', gatePoint: [-16, 0.22, 4] },
  container_yard: { roadNode: 'r_cy', gatePoint: [-4, 0.22, 10] },
  seaport: { roadNode: 'r_port', gatePoint: [7, 0.22, 12.5] },
  airport: { roadNode: 'r_e_t', gatePoint: [18, 0.22, -2] },
  freight_forwarder: { roadNode: 'r_fwd', gatePoint: [2, 0.22, -2] },
  bank: { roadNode: 'r_fwd', gatePoint: [9, 0.22, -2] },
  insurance: { roadNode: 'r_cus', gatePoint: [9, 0.22, 4] },
  customs: { roadNode: 'r_cus', gatePoint: [2, 0.22, 4] },
  importer: { roadNode: 'r_imp', gatePoint: [22, 0.22, 12] },
  retail: { roadNode: 'r_ret', gatePoint: [22, 0.22, -9] },
};

function offsetPoint(
  p: [number, number, number],
  district: DistrictSide
): [number, number, number] {
  const [ox, oy, oz] = DISTRICT_OFFSETS[district];
  return [p[0] + ox, p[1] + oy, p[2] + oz];
}

function offsetPoints(
  pts: [number, number, number][],
  district: DistrictSide
): [number, number, number][] {
  return pts.map((p) => offsetPoint(p, district));
}

function findRoadWaypoints(
  fromId: BuildingId,
  toId: BuildingId,
  district: DistrictSide = 'export'
): [number, number, number][] {
  const startEntry = BUILDING_ROAD_ENTRY[fromId];
  const endEntry = BUILDING_ROAD_ENTRY[toId];
  const startNode = startEntry.roadNode;
  const endNode = endEntry.roadNode;

  const queue: RoadNodeId[][] = [[startNode]];
  const visited = new Set<RoadNodeId>([startNode]);
  let path: RoadNodeId[] = [startNode, endNode];

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const tail = curr[curr.length - 1];
    if (tail === endNode) {
      path = curr;
      break;
    }
    for (const next of ROAD_EDGES[tail]) {
      if (next === 'r_ret' && fromId !== 'retail' && toId !== 'retail') {
        continue;
      }
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...curr, next]);
      }
    }
  }

  const pts: [number, number, number][] = [startEntry.gatePoint];
  for (const node of path) {
    const c = ROAD_COORDS[node];
    const last = pts[pts.length - 1];
    if (Math.hypot(c[0] - last[0], c[2] - last[2]) > 0.25) {
      pts.push(c);
    }
  }
  const endGate = endEntry.gatePoint;
  const last = pts[pts.length - 1];
  if (Math.hypot(endGate[0] - last[0], endGate[2] - last[2]) > 0.25) {
    pts.push(endGate);
  }
  return offsetPoints(pts, district);
}

const EXPORT_PORT_BERTH: [number, number, number] = [7, -0.02, 19.95];
const IMPORT_PORT_BERTH: [number, number, number] = [7, -0.02, -38.05];

// Smooth ocean corridor clearing Export/Import peninsulas and central channel
const SEA_TRANSIT_CONTROLS_EXP_TO_IMP: [number, number, number][] = [
  EXPORT_PORT_BERTH,       // Export Seaport Berth (Origin Dock)
  [14.5, -0.02, 22.8],     // Departure Channel clearing quay
  [26.5, -0.02, 24.0],     // South of Export East Peninsula
  [36.5, -0.02, 17.5],     // Rounding SE cape into Open Sea
  [39.5, -0.02, 3.0],      // Open Sea Route (East Corridor)
  [39.5, -0.02, -16.5],    // International Maritime Transit
  [36.5, -0.02, -28.0],    // Turning West into Central Maritime Channel
  [27.0, -0.02, -32.2],    // Central Maritime Channel
  [16.5, -0.02, -35.4],    // Import Port Approach Channel
  IMPORT_PORT_BERTH,       // Import Seaport Berth (Destination Dock)
];

function buildMaritimeCurveWaypoints(
  originDistrict: DistrictSide,
  destDistrict: DistrictSide
): [number, number, number][] {
  const rawControls =
    originDistrict === 'export' && destDistrict === 'import'
      ? SEA_TRANSIT_CONTROLS_EXP_TO_IMP
      : [...SEA_TRANSIT_CONTROLS_EXP_TO_IMP].reverse();

  const curve = new THREE.CatmullRomCurve3(
    rawControls.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
    false,
    'catmullrom',
    0.35
  );
  return curve
    .getPoints(48)
    .map((v): [number, number, number] => [
      Number(v.x.toFixed(3)),
      Number(v.y.toFixed(3)),
      Number(v.z.toFixed(3)),
    ]);
}

export function getPortBerthPoint(district: DistrictSide): [number, number, number] {
  return district === 'export' ? [...EXPORT_PORT_BERTH] : [...IMPORT_PORT_BERTH];
}

export function buildRouteSegments(
  nodes: BuildingId[],
  mode: TransportMode,
  direction: DistrictSide = 'export'
): RouteSegment[] {
  const segments: RouteSegment[] = [];
  const originDistrict: DistrictSide = direction;
  const destDistrict: DistrictSide = direction === 'export' ? 'import' : 'export';
  let currentDistrict: DistrictSide = originDistrict;

  for (let i = 0; i < nodes.length - 1; i++) {
    const fromId = nodes[i];
    const toId = nodes[i + 1];
    const fromB = BUILDING_MAP[fromId];
    const toB = BUILDING_MAP[toId];

    // International maritime crossing when departing origin seaport
    if (fromId === 'seaport' && toId !== 'seaport' && currentDistrict === originDistrict) {
      const originBerth = getPortBerthPoint(originDistrict);
      const destBerth = getPortBerthPoint(destDistrict);
      const seaWaypoints = buildMaritimeCurveWaypoints(originDistrict, destDistrict);

      // 1. Loading at Origin Port (vessel stays docked)
      segments.push({
        from: 'seaport',
        to: 'seaport',
        fromDistrict: originDistrict,
        toDistrict: originDistrict,
        mode: 'sea',
        vehicle: 'container_ship',
        waypoints: [originBerth, originBerth],
        stageLabel: 'Vessel Loading at Origin Port',
        stageLabelVi: 'Xếp container lên tàu tại Cảng xuất',
        statusOnEnter: 'Loading',
        eventOnEnter: 'CARGO_LOADED',
        durationSec: 2.4,
        isStationaryDock: true,
        dockHeading: [1, 0, 0],
      });

      // 2. Unidirectional Maritime Voyage across open sea to Destination Port
      segments.push({
        from: 'seaport',
        to: 'seaport',
        fromDistrict: originDistrict,
        toDistrict: destDistrict,
        mode: 'sea',
        vehicle: 'container_ship',
        waypoints: seaWaypoints,
        stageLabel: 'Maritime Ocean Voyage (Origin → Destination Port)',
        stageLabelVi: 'Hải trình tàu container qua tuyến biển quốc tế',
        statusOnEnter: 'Departed',
        eventOnEnter: 'VESSEL_DEPARTED',
        durationSec: 12.0,
      });

      // 3. Arrival & Unloading at Destination Port (vessel remains docked)
      segments.push({
        from: 'seaport',
        to: 'seaport',
        fromDistrict: destDistrict,
        toDistrict: destDistrict,
        mode: 'sea',
        vehicle: 'container_ship',
        waypoints: [destBerth, destBerth],
        stageLabel: 'Vessel Unloading at Destination Port',
        stageLabelVi: 'Dỡ hàng khỏi tàu tại Cảng nhập',
        statusOnEnter: 'Unloading',
        eventOnEnter: 'VESSEL_ARRIVED',
        durationSec: 2.4,
        isStationaryDock: true,
        dockHeading: [-1, 0, 0],
      });

      // Transition logistics workflow into Destination District
      currentDistrict = destDistrict;

      // 4. Destination Port release & inland drayage to next node (customs/importer/etc.)
      const postPortVehicle: RouteSegment['vehicle'] =
        toId === 'retail' ? 'delivery_van' : 'container_truck';
      const postPortStatus: RouteSegment['statusOnEnter'] =
        toId === 'customs' ? 'Customs Clearance' : 'Released';
      const postPortEvent: RouteSegment['eventOnEnter'] =
        toId === 'customs' ? 'CUSTOMS_SUBMITTED' : 'CARGO_RELEASED';

      segments.push({
        from: 'seaport',
        to: toId,
        fromDistrict: currentDistrict,
        toDistrict: currentDistrict,
        mode: 'road',
        vehicle: postPortVehicle,
        waypoints: findRoadWaypoints('seaport', toId, currentDistrict),
        stageLabel:
          toId === 'customs'
            ? 'Destination Customs Clearance'
            : `Port Release & Drayage to ${toB.shortName}`,
        stageLabelVi:
          toId === 'customs'
            ? 'Thông quan Nhập khẩu tại Cảng đến'
            : `Giải phóng hàng & kéo xe về ${toB.shortName}`,
        statusOnEnter: postPortStatus,
        eventOnEnter: postPortEvent,
        durationSec: 3.8,
      });
      continue;
    }

    // International air freight crossing when departing origin airport
    if (
      fromId === 'airport' &&
      currentDistrict === originDistrict &&
      (toId === 'importer' ||
        toId === 'fulfillment' ||
        toId === 'distribution' ||
        toId === 'customs')
    ) {
      const p1 = offsetPoint([fromB.position[0], 0.45, fromB.position[2]], originDistrict);
      const p2 = offsetPoint([fromB.position[0], 0.45, fromB.position[2]], destDistrict);
      segments.push({
        from: 'airport',
        to: 'airport',
        fromDistrict: originDistrict,
        toDistrict: destDistrict,
        mode: 'air',
        vehicle: 'cargo_aircraft',
        waypoints: [
          p1,
          [(p1[0] + p2[0]) / 2 + 8, 7.2, (p1[2] + p2[2]) / 2],
          p2,
        ],
        stageLabel: 'Dedicated Air Freight Flight',
        stageLabelVi: 'Chuyến bay vận tải hàng không quốc tế',
        statusOnEnter: 'Departed',
        eventOnEnter: 'VESSEL_DEPARTED',
        durationSec: 4.8,
      });

      currentDistrict = destDistrict;

      segments.push({
        from: 'airport',
        to: toId,
        fromDistrict: currentDistrict,
        toDistrict: currentDistrict,
        mode: 'road',
        vehicle: mode === 'air' ? 'reefer_truck' : 'dry_van_truck',
        waypoints: findRoadWaypoints('airport', toId, currentDistrict),
        stageLabel:
          toId === 'customs'
            ? 'Destination Airport Customs Clearance'
            : `Airport Release & Delivery to ${toB.shortName}`,
        stageLabelVi:
          toId === 'customs'
            ? 'Thông quan Nhập khẩu tại Sân bay đích'
            : `Nhận hàng sân bay & giao tới ${toB.shortName}`,
        statusOnEnter: toId === 'customs' ? 'Customs Clearance' : 'Released',
        eventOnEnter: toId === 'customs' ? 'CUSTOMS_SUBMITTED' : 'CARGO_RELEASED',
        durationSec: 3.4,
      });
      continue;
    }

    let segMode: TransportMode = 'road';
    let vehicle: RouteSegment['vehicle'] = 'container_truck';
    let stageLabel = `Road Transit to ${toB.shortName}`;
    let stageLabelVi = `Vận chuyển đường bộ tới ${toB.shortName}`;
    let statusOnEnter: RouteSegment['statusOnEnter'] = 'In Transit';
    let eventOnEnter: RouteSegment['eventOnEnter'] = 'TRUCK_DISPATCHED';
    let durationSec = 3.8;
    let waypoints: [number, number, number][] = [];

    if (fromId === 'supplier' && toId === 'factory') {
      vehicle = 'box_truck';
      stageLabel = 'Raw Material Delivery';
      stageLabelVi = 'Cung ứng nguyên vật liệu tới Nhà máy';
      statusOnEnter = 'Preparing';
      eventOnEnter = 'CARGO_CREATED';
    } else if (fromId === 'factory' && toId === 'packaging') {
      vehicle = 'forklift';
      stageLabel = 'Production to Packaging';
      stageLabelVi = 'Chuyển hàng từ Nhà máy sang Đóng gói';
      statusOnEnter = 'Preparing';
      eventOnEnter = 'PRODUCTION_COMPLETED';
      durationSec = 2.8;
    } else if (fromId === 'factory' && toId === 'warehouse') {
      vehicle = 'box_truck';
      stageLabel = 'Factory Dispatch to Warehouse';
      stageLabelVi = 'Xuất xưởng đưa hàng về Kho';
      statusOnEnter = 'Preparing';
      eventOnEnter = 'PRODUCTION_COMPLETED';
    } else if (fromId === 'packaging' && toId === 'warehouse') {
      vehicle = 'box_truck';
      stageLabel = 'Export Consolidation to Warehouse';
      stageLabelVi = 'Gom hàng xuất khẩu về Kho';
      statusOnEnter = 'Ready for Pickup';
      eventOnEnter = 'CARGO_PACKED';
    } else if (fromId === 'rail_terminal' || toId === 'rail_terminal') {
      segMode = 'rail';
      vehicle = 'freight_train';
      durationSec = 4.2;
      if (toId === 'rail_terminal') {
        stageLabel = `Intermodal Rail Transfer to ${toB.shortName}`;
        stageLabelVi = `Vận tải đường sắt tới ${toB.shortName}`;
        statusOnEnter = 'In Transit';
        eventOnEnter = 'TRUCK_DISPATCHED';
      } else if (toId === 'customs') {
        stageLabel = 'Intermodal Rail Linehaul to Customs Gate';
        stageLabelVi = 'Tàu hỏa liên vận đưa hàng tới Trạm Hải quan';
        statusOnEnter = 'Customs Clearance';
        eventOnEnter = 'CUSTOMS_SUBMITTED';
        waypoints = offsetPoints(
          [
            [-18, 0.2, 5],
            [-4, 0.2, 5],
            [2, 0.2, 4],
          ],
          currentDistrict
        );
      } else if (toId === 'container_yard') {
        stageLabel = 'Intermodal Rail Linehaul to CY';
        stageLabelVi = 'Tàu hỏa liên vận chuyển container ra Bãi CY';
        statusOnEnter = 'At Port';
        eventOnEnter = 'TRUCK_ARRIVED';
        waypoints = offsetPoints(
          [
            [-18, 0.2, 5],
            [-4, 0.2, 5],
            [-4, 0.2, 10],
          ],
          currentDistrict
        );
      } else {
        stageLabel = `Intermodal Rail Freight to ${toB.shortName}`;
        stageLabelVi = `Tàu hỏa liên vận tới ${toB.shortName}`;
        statusOnEnter = toId === 'seaport' || toId === 'airport' ? 'At Port' : 'In Transit';
        eventOnEnter = toId === 'seaport' || toId === 'airport' ? 'TRUCK_ARRIVED' : 'TRUCK_DISPATCHED';
      }
    } else if (toId === 'truck_terminal') {
      vehicle = mode === 'air' ? 'reefer_truck' : 'container_truck';
      stageLabel = 'Container Dispatch via Truck';
      stageLabelVi = 'Điều phối xe đầu kéo tại Bãi xe tải';
      statusOnEnter = 'In Transit';
      eventOnEnter = 'TRUCK_DISPATCHED';
    } else if (fromId === 'truck_terminal' && toId === 'container_yard') {
      vehicle = mode === 'air' ? 'reefer_truck' : 'container_truck';
      stageLabel = 'Truck Haulage to Container Yard';
      stageLabelVi = 'Vận chuyển container ra Bãi CY';
      statusOnEnter = 'In Transit';
      eventOnEnter = 'TRUCK_DISPATCHED';
    } else if (toId === 'customs') {
      vehicle = mode === 'air' ? 'reefer_truck' : 'container_truck';
      stageLabel =
        currentDistrict === destDistrict && originDistrict !== destDistrict
          ? 'Destination Customs Clearance'
          : 'Export Customs Gate Inspection';
      stageLabelVi =
        currentDistrict === destDistrict && originDistrict !== destDistrict
          ? 'Thông quan Nhập khẩu tại Hải quan đích'
          : 'Kiểm tra & thông quan tại Hải quan Xuất khẩu';
      statusOnEnter = 'Customs Clearance';
      eventOnEnter = 'CUSTOMS_SUBMITTED';
    } else if (toId === 'container_yard') {
      vehicle = 'container_truck';
      stageLabel = 'Container Yard Gate-In';
      stageLabelVi = 'Hạ bãi Container Yard (Gate-In)';
      statusOnEnter = 'At Port';
      eventOnEnter = 'TRUCK_ARRIVED';
    } else if (toId === 'seaport') {
      vehicle = 'container_truck';
      stageLabel = 'Quay Transfer to Origin Seaport Berth';
      stageLabelVi = 'Chuyển container ra cầu tàu Cảng biển';
      statusOnEnter = 'At Port';
      eventOnEnter = 'TRUCK_ARRIVED';
    } else if (toId === 'airport') {
      vehicle = mode === 'air' ? 'reefer_truck' : 'box_truck';
      stageLabel = 'Airfield Cargo Screening & ULD Build';
      stageLabelVi = 'Soi chiếu & chất mâm ULD tại Sân bay';
      statusOnEnter = 'At Port';
      eventOnEnter = 'CARGO_RECEIVED_AT_WAREHOUSE';
    } else if (toId === 'retail') {
      vehicle = 'delivery_van';
      stageLabel = 'Last-Mile Store & Customer Delivery';
      stageLabelVi = 'Giao hàng chặng cuối tới Bán lẻ';
      statusOnEnter = 'Out for Delivery';
      eventOnEnter = 'CARGO_RELEASED';
    } else if (
      fromId === 'customs' &&
      (toId === 'importer' || toId === 'distribution' || toId === 'fulfillment') &&
      currentDistrict === destDistrict
    ) {
      vehicle = mode === 'air' ? 'reefer_truck' : 'container_truck';
      stageLabel = `Customs Released → Inland Delivery to ${toB.shortName}`;
      stageLabelVi = `Thông quan xong → Giao hàng về ${toB.shortName}`;
      statusOnEnter = 'Released';
      eventOnEnter = 'CARGO_RELEASED';
    } else if (fromId === 'importer' || toId === 'distribution' || toId === 'fulfillment') {
      vehicle = 'dry_van_truck';
      stageLabel = `Inland Distribution to ${toB.shortName}`;
      stageLabelVi = `Phân phối nội địa tới ${toB.shortName}`;
      statusOnEnter = 'Released';
      eventOnEnter = 'CARGO_RELEASED';
    }

    if (waypoints.length === 0) {
      waypoints = findRoadWaypoints(fromId, toId, currentDistrict);
    }

    segments.push({
      from: fromId,
      to: toId,
      fromDistrict: currentDistrict,
      toDistrict: currentDistrict,
      mode: segMode,
      vehicle,
      waypoints,
      stageLabel,
      stageLabelVi,
      statusOnEnter,
      eventOnEnter,
      durationSec,
    });
  }
  return segments;
}
