import {
  DiscrepancyScenario,
  KnowledgeNode,
  TradeDocument,
  WorkflowStage,
} from '../types/logistics';

export const KNOWLEDGE_NODES: KnowledgeNode[] = [
  {
    id: 'k_port_terminal',
    title: 'Port Operations: CY, CFS, Gate, Berth & STS Cranes',
    category: 'Port Operations',
    relatedBuildingId: 'seaport',
    definition:
      'A container seaport bridges inland road/rail transport and ocean shipping through distinct operational zones: Gate, Container Yard (CY), Container Freight Station (CFS), and Ship Berth.',
    explanation:
      'Full Container Load (FCL) shipments gate into the Container Yard (CY) where Yard Planners assign slot stacks by vessel, weight class, and port of discharge. Less-than-Container Load (LCL) shipments consolidate at a CFS before stuffing. At the berth, Ship-to-Shore (STS) gantry cranes load containers following the Vessel Bay Plan.',
    example:
      'An FCL 40\' HC container arrives at Gate-In with an Equipment Interchange Receipt (EIR) and Verified Gross Mass (VGM). After customs release, a terminal tractor carries it under the STS crane to load into Bay 14.',
    relatedConcepts: ['Container Yard (CY)', 'CFS Consolidation', 'Demurrage vs Detention', 'VGM (SOLAS)'],
    commonMistakes: [
      'Confusing Demurrage (container sitting inside port terminal past free time) with Detention (container held outside port past free time).',
      'Missing the port VGM / CY cut-off, causing the container to be "rolled" to next week’s sailing.',
    ],
    quiz: {
      question: 'Which port fee accrues when a loaded import container remains inside the port terminal beyond its allowed free days?',
      options: ['Detention', 'Demurrage', 'Deadfreight'],
      correctIndex: 1,
      explanation: 'Demurrage applies to container usage INSIDE the terminal/port before gate-out. Detention applies to equipment held OUTSIDE the port.',
    },
  },
  {
    id: 'k_warehouse_ops',
    title: 'Warehouse Operations: Receiving, Put-Away, WMS & FIFO/FEFO',
    category: 'Warehouse & Inventory',
    relatedBuildingId: 'warehouse',
    definition:
      'Core warehouse execution spans five continuous flows: Receiving, Put-Away, Storage, Picking/Packing, and Dispatch, orchestrated by a Warehouse Management System (WMS).',
    explanation:
      'Inventory rotation strategy depends on product characteristics: FIFO (First-In, First-Out) prevents general stock obsolescence; FEFO (First-Expired, First-Out) is mandatory for pharmaceuticals and food; LIFO is reserved for non-perishable bulk stacks like construction aggregate.',
    example:
      'At the Export Warehouse, pallets from Packaging are scanned into WMS bin B-12, assigned FEFO batch priority, then picked by reach truck to stuff a 40\' Reefer container.',
    relatedConcepts: ['Cross-Docking', 'FIFO / FEFO / LIFO', 'WMS Slotting', 'Cycle Counting'],
    commonMistakes: [
      'Skipping physical carton/seal verification at Receiving, creating phantom inventory in the WMS.',
      'Applying FIFO instead of FEFO when newer production lots have earlier expiry dates.',
    ],
    quiz: {
      question: 'A warehouse handles temperature-sensitive vaccines with varying expiration dates. Which inventory rotation rule MUST the WMS enforce?',
      options: ['LIFO (Last-In, First-Out)', 'FEFO (First-Expired, First-Out)', 'Random Slotting'],
      correctIndex: 1,
      explanation: 'FEFO ensures units closest to expiration ship first regardless of when they arrived at the warehouse.',
    },
  },
  {
    id: 'k_road_rail_transport',
    title: 'Road, Rail & Intermodal Transport Planning',
    category: 'Transport Modes',
    relatedBuildingId: 'truck_terminal',
    definition:
      'Inland freight combines flexible Road Drayage (tractors, 20\'/40\' chassis, dry vans, reefers) with high-capacity Intermodal Rail corridors.',
    explanation:
      'Road transport excels at door-to-door flexibility and short-to-medium drayage. Intermodal rail transfers standardized ISO containers onto flat wagons for long inland hauls (>500 km), cutting fuel cost and emissions while avoiding highway congestion.',
    example:
      'A tractor pulls a 40\' GP container on a tri-axle chassis 40 km to the Intermodal Rail Terminal, where a rail gantry crane loads it onto a block train bound for the Deep-Sea Port.',
    relatedConcepts: ['Drayage', 'Intermodal vs Multimodal', 'Chassis Pool', 'Freight Pricing (per TEU / per km)'],
    commonMistakes: [
      'Booking a 20\' heavy container without checking road axle-weight limits (often requiring a tri-axle chassis).',
      'Confusing Multimodal (single carrier/contract across modes) with Intermodal (separate contracts per leg using standardized containers).',
    ],
    quiz: {
      question: 'What defines "Intermodal" transport compared to general bulk transloading?',
      options: [
        'Cargo stays inside the same standardized container/unit across different transport modes without handling the goods inside',
        'Cargo is unpacked at every terminal onto smaller pallets',
        'Only trucks are used for the entire journey',
      ],
      correctIndex: 0,
      explanation: 'Intermodal transport moves freight inside the same sealed container across truck, rail, and ship, minimizing handling damage and dwell time.',
    },
  },
  {
    id: 'k_air_cargo',
    title: 'Air Cargo: Dedicated Freighters, Belly Cargo & ULDs',
    category: 'Transport Modes',
    relatedBuildingId: 'airport',
    definition:
      'Air freight moves via Dedicated Cargo Aircraft (main-deck freighters) or Passenger Aircraft Belly Cargo using standardized aluminum Unit Load Devices (ULDs).',
    explanation:
      'Air freight rates are billed on Chargeable Weight — whichever is greater between Actual Gross Weight and Volumetric Weight (L×W×H cm / 6000). Time-critical electronics, fashion, and cold-chain pharma rely on air cargo despite higher per-kg cost.',
    example:
      'A 400 kg shipment occupying 3.6 CBM has a volumetric weight of 600 kg (3.6 × 166.67), so the airline bills 600 kg chargeable weight under the Master Air Waybill (MAWB).',
    relatedConcepts: ['Chargeable Weight (1:6000)', 'ULD Containers', 'MAWB vs HAWB', 'IATA Dangerous Goods'],
    commonMistakes: [
      'Quoting air freight strictly on scale weight without calculating dimensional/volumetric weight.',
      'Assuming a passenger widebody belly can accept tall main-deck pallets (height limit ~160 cm vs 300 cm on a freighter).',
    ],
    quiz: {
      question: 'An air shipment weighs 250 kg actual gross weight, and its volumetric weight is 420 kg. What weight does the airline charge?',
      options: ['250 kg (Actual Weight)', '335 kg (Average)', '420 kg (Chargeable Volumetric Weight)'],
      correctIndex: 2,
      explanation: 'Air carriers always bill on Chargeable Weight = max(Actual Weight, Volumetric Weight).',
    },
  },
  {
    id: 'k_customs_clearance',
    title: 'Customs Clearance, HS Codes & Valuation',
    category: 'Customs & Compliance',
    relatedBuildingId: 'customs',
    definition:
      'Customs authorities regulate cross-border cargo using Harmonized System (HS) tariff codes, declared customs value, origin rules, and physical/X-ray inspections.',
    explanation:
      'Every product entering international trade carries a 6-digit global HS code (plus 2–4 national tariff digits). An incorrect HS code leads to wrong duty calculations, customs holds, fines, or invalid preferential tariff claims under Free Trade Agreements.',
    example:
      'Customs flags a container because the Commercial Invoice lists "Electronic Parts" without a 6-digit HS code matching the Certificate of Origin.',
    relatedConcepts: ['HS Code Classification', 'Customs Valuation (CIF/FOB basis)', 'Certificate of Origin', 'Customs Hold'],
    commonMistakes: [
      'Using vague cargo descriptions like "Spare Parts" or "Sample" on a Commercial Invoice.',
      'Submitting mismatched carton counts or weights between the Commercial Invoice and Packing List.',
    ],
    quiz: {
      question: 'Why does a wrong HS Code on a Customs Declaration trigger a compliance hold?',
      options: [
        'It changes the ship’s sailing speed',
        'It directly determines import duty rates, regulatory permits, and FTA eligibility',
        'It voids the shipping container serial number',
      ],
      correctIndex: 1,
      explanation: 'HS classification governs duty rates, import licenses/quotas, and trade agreement benefits.',
    },
  },
  {
    id: 'k_trade_finance',
    title: 'Trade Finance: Letters of Credit & Document Compliance',
    category: 'Trade Finance',
    relatedBuildingId: 'bank',
    definition:
      'A Letter of Credit (L/C) is a bank’s conditional payment undertaking to pay the Exporter provided exact, discrepancy-free shipping documents are presented on time.',
    explanation:
      'Banks deal strictly in documents, not physical goods (UCP 600). Even a minor typo — a misspelled consignee name, late shipment date, or 5-carton mismatch between Invoice and Packing List — allows the Issuing Bank to refuse payment as an L/C Discrepancy.',
    example:
      'The Exporter presents the Commercial Invoice, Packing List, Insurance Certificate, and Clean On-Board B/L to the Advising Bank within 21 days of shipment to unlock payment.',
    relatedConcepts: ['Letter of Credit (MT700)', 'UCP 600 Strict Compliance', 'Documentary Collection (D/P, D/A)', 'Open Account'],
    commonMistakes: [
      'Assuming a minor quantity or spelling discrepancy between documents will be ignored by the bank.',
      'Shipping after the L/C "Latest Date of Shipment" without requesting an amendment first.',
    ],
    quiz: {
      question: 'Under UCP 600 Letter of Credit rules, what do banks examine to authorize payment?',
      options: [
        'Physical inspection of the goods inside the container',
        'Strict facial compliance of the presented trade documents against the L/C terms',
        'Verbal confirmation from the truck driver',
      ],
      correctIndex: 1,
      explanation: 'Under UCP 600, banks examine documents exclusively on their face to ensure strict compliance with L/C stipulations.',
    },
  },
  {
    id: 'k_cargo_insurance',
    title: 'Marine & Cargo Insurance (Institute Cargo Clauses A/B/C)',
    category: 'Port Operations',
    relatedBuildingId: 'insurance',
    definition:
      'Cargo insurance protects cargo owners against financial loss from transit damage, theft, vessel casualties, or General Average.',
    explanation:
      'Institute Cargo Clauses define three tiers: Clause C (minimum named perils like sinking, fire, collision — required under CIF), Clause B (adds water ingress, washing overboard), and Clause A (All-Risk cover excluding specific war/inherent vice — required under CIP Incoterms 2020).',
    example:
      'If seawater enters a container during rough weather, Clause C may NOT cover wet damage, whereas Clause A covers it.',
    relatedConcepts: ['Clause A vs Clause C', 'General Average', '110% Insured Value', 'CIF vs CIP Insurance'],
    commonMistakes: [
      'Assuming the carrier’s standard liability covers full cargo value (ocean carrier liability is capped at tiny per-package limits!).',
    ],
    quiz: {
      question: 'Which Institute Cargo Clause tier provides "All-Risk" coverage and is mandatory under CIP Incoterms 2020?',
      options: ['Clause C', 'Clause B', 'Clause A'],
      correctIndex: 2,
      explanation: 'Institute Cargo Clauses (A) provides the broadest All-Risk coverage and became the mandatory default for CIP in Incoterms 2020.',
    },
  },
  {
    id: 'k_freight_forwarding',
    title: 'Freight Forwarding & Carrier Coordination',
    category: 'Transport Modes',
    relatedBuildingId: 'freight_forwarder',
    definition:
      'A Freight Forwarder acts as the architect of cargo movement, contracting space with ocean/air/road carriers and managing documentation across borders.',
    explanation:
      'Forwarders issue House Bills of Lading (HBL) or House Air Waybills (HAWB) for consolidated shipments while booking Master B/Ls (MBL) with actual vessel/airline operators.',
    example:
      'The Exporter sends Cargo Readiness Date, gross weight, CBM, and HS code; the Forwarder books a 40\' HC slot and issues a Booking Confirmation.',
    relatedConcepts: ['NVOCC', 'Master vs House B/L', 'LCL Consolidation', 'Shipping Instructions (SI)'],
    commonMistakes: [
      'Requesting a booking without providing accurate gross weight, dimensions, or hazardous cargo status.',
    ],
    quiz: {
      question: 'Which five core details does a Freight Forwarder need first to place a carrier booking?',
      options: [
        'Factory employee count and office address',
        'Cargo readiness date, gross weight, volume/dimensions, cargo type, and transport mode',
        'End consumer phone numbers only',
      ],
      correctIndex: 1,
      explanation: 'Carriers allocate vessel/aircraft capacity and equipment based on readiness date, weight, dimensions (CBM), cargo nature, and mode.',
    },
  },
  {
    id: 'k_ecommerce_fulfillment',
    title: 'E-Commerce Fulfillment & Last-Mile Delivery',
    category: 'E-Commerce Fulfillment',
    relatedBuildingId: 'fulfillment',
    definition:
      'Omnichannel and e-commerce logistics compress order-to-door lead times using automated sorting, AMRs, parcel carriers, and last-mile delivery hubs.',
    explanation:
      'Unlike palletized B2B shipments, B2C fulfillment handles high-SKU, single-piece orders with rapid peak-season volume spikes, dynamic parcel carrier routing, and Proof of Delivery (POD) capture.',
    example:
      'Online orders flow into the Fulfillment Hub via API, AMRs bring inventory pods to pack stations, and electric delivery vans execute final customer drop-off.',
    relatedConcepts: ['OTIF (On-Time In-Full)', 'AMR / AGV Robotics', 'Last-Mile Density', 'Reverse Logistics'],
    commonMistakes: [
      'Failing to pre-position safety stock before seasonal surges, leading to split shipments and ballooning last-mile parcel costs.',
    ],
    quiz: {
      question: 'Which metric measures whether customer orders arrive both within the promised SLA window and with complete accuracy?',
      options: ['VGM', 'OTIF (On-Time In-Full)', 'TEU'],
      correctIndex: 1,
      explanation: 'OTIF (On-Time In-Full) is the gold standard KPI for fulfillment and last-mile customer service.',
    },
  },
  {
    id: 'k_supplier_sourcing',
    title: 'Upstream Sourcing & Material Readiness',
    category: 'Warehouse & Inventory',
    relatedBuildingId: 'supplier',
    definition:
      'Upstream sourcing aligns raw material availability, supplier lead times, and quality certificates with manufacturing schedules.',
    explanation:
      'Any upstream delay at the Raw Material Supplier propagates downstream as the Bullwhip Effect — stalling factory production and missing booked vessel cut-offs.',
    example:
      'Supplier dispatches resin pellets with a Mill Test Certificate ahead of factory extrusion scheduling.',
    relatedConcepts: ['Bullwhip Effect', 'Safety Stock', 'Lead Time Variability', 'Purchase Order'],
    commonMistakes: [
      'Single-sourcing critical raw materials without buffer inventory or backup qualification.',
    ],
    quiz: {
      question: 'What phenomenon describes small demand or supply delays upstream amplifying into huge inventory swings across the supply chain?',
      options: ['General Average', 'The Bullwhip Effect', 'Cross-Docking'],
      correctIndex: 1,
      explanation: 'The Bullwhip Effect occurs when order variability amplifies moving upstream from retail to factories and raw material suppliers.',
    },
  },
  {
    id: 'k_production_leadtime',
    title: 'Manufacturing Lead Time & Cargo Readiness',
    category: 'Warehouse & Inventory',
    relatedBuildingId: 'factory',
    definition:
      'Production planning coordinates raw material intake, manufacturing cycle time, QC release, and Cargo Readiness Date (CRD).',
    explanation:
      'Export logistics planning pivots around the Cargo Readiness Date: booking too early risks vessel roll/no-show fees, while finishing late misses shipping cut-offs.',
    example:
      'Plant finishes 1,000 units on Day 4 and triggers Cargo Readiness Notice to the Freight Forwarder.',
    relatedConcepts: ['Cargo Readiness Date (CRD)', 'Make-to-Order vs Make-to-Stock', 'QC Hold'],
    commonMistakes: [
      'Booking a port container pickup before Quality Control has signed off finished goods.',
    ],
    quiz: {
      question: 'What milestone tells the Freight Forwarder that manufactured goods are packed, inspected, and ready for pickup?',
      options: ['Arrival Notice', 'Cargo Readiness Date (CRD)', 'Proof of Delivery'],
      correctIndex: 1,
      explanation: 'Cargo Readiness Date (CRD) anchors inland pickup, customs filing, and carrier cut-off scheduling.',
    },
  },
  {
    id: 'k_packaging_unitload',
    title: 'Export Packaging, Palletization & Unit Loads',
    category: 'Warehouse & Inventory',
    relatedBuildingId: 'packaging',
    definition:
      'Export packaging unitizes individual cartons onto standardized pallets (EUR/ISO) with ISPM-15 wood treatment, shock protection, and shipping marks.',
    explanation:
      'Proper unitization maximizes container cube utilization while preventing crushing, moisture damage, and customs pest-quarantine rejections.',
    example:
      '1,000 cartons are stacked across 20 heat-treated ISPM-15 pallets, shrink-wrapped, and weighed for the Packing List.',
    relatedConcepts: ['ISPM-15 Wood Packaging', 'CBM Cube Utilization', 'Palletization', 'Shipping Marks'],
    commonMistakes: [
      'Shipping untreated wooden pallets internationally — customs will quarantine or destroy non-ISPM-15 wood.',
    ],
    quiz: {
      question: 'Why must wooden export pallets carry the ISPM-15 stamp?',
      options: [
        'To reduce ocean freight rates by 20%',
        'To certify heat/pest treatment so customs does not quarantine the shipment for invasive pests',
        'To replace the Commercial Invoice',
      ],
      correctIndex: 1,
      explanation: 'ISPM-15 certifies phytosanitary treatment of solid wood packaging to prevent pest spread across borders.',
    },
  },
  {
    id: 'k_import_receiving',
    title: 'Import Receiving, Delivery Order & Final Reconciliation',
    category: 'Customs & Compliance',
    relatedBuildingId: 'importer',
    definition:
      'After import customs clearance and carrier Delivery Order (D/O) release, the Importer inspects container seals, unloads, and reconciles physical quantities.',
    explanation:
      'If a container arrives with a broken seal or shortage, the receiving team must note exceptions immediately on the Proof of Delivery (POD) before the driver leaves to preserve carrier/insurance claim rights.',
    example:
      'Importer verifies Seal #984210 matches the Bill of Lading, unloads 1,000 cartons, and signs a clean POD.',
    relatedConcepts: ['Delivery Order (D/O)', 'Seal Verification', 'Clean vs Claused POD', 'Carrier Claim'],
    commonMistakes: [
      'Signing a clean POD before checking carton counts or visible moisture damage.',
    ],
    quiz: {
      question: 'What should a receiving warehouse do if a container arrives with a broken seal and missing cartons?',
      options: [
        'Sign a clean POD anyway to save time',
        'Photograph the seal/cargo and note the exact shortage on the POD before the driver departs',
        'Throw away the Packing List',
      ],
      correctIndex: 1,
      explanation: 'Noting discrepancies immediately on the POD with photo evidence is essential to pursue a carrier or marine insurance claim.',
    },
  },
  {
    id: 'k_green_modal_shift',
    title: 'Modal Shift & Low-Carbon Freight Corridors',
    titleVi: 'Chuyển dịch Phương thức (Modal Shift) & Hành lang Vận tải Xanh',
    category: 'Green Logistics & CBAM',
    categoryVi: 'Logistics Xanh & CBAM',
    relatedBuildingId: 'rail_terminal',
    definition:
      'Modal shift transfers freight from carbon-intensive road or air transport onto electric rail or container sea vessels to cut gCO2e per tonne-km by 60–96%.',
    definitionVi:
      'Chuyển dịch phương thức (Modal Shift) là việc chuyển hàng hóa từ đường bộ diesel hoặc hàng không phát thải cao sang đường sắt điện khí hóa hoặc tàu biển container, giúp giảm 60–96% lượng khí thải gCO2e trên mỗi tấn-km.',
    explanation:
      'Under GLEC Framework v3, dedicated air freight emits ~602 gCO2e/t-km and diesel trucking emits ~62 gCO2e/t-km, whereas electric rail emits ~22 gCO2e/t-km and ocean container vessels ~16 gCO2e/t-km. Shifting inland port drayage above 250 km from diesel truck to rail intermodal sharply reduces both fuel burn and port highway congestion.',
    explanationVi:
      'Theo chuẩn GLEC v3, vận tải hàng không phát thải khoảng 602 gCO2e/tấn-km và xe đầu kéo diesel phát thải 62 gCO2e/tấn-km, trong khi đường sắt chỉ phát thải ~22 gCO2e/tấn-km và tàu biển container ~16 gCO2e/tấn-km. Chuyển các chặng nội địa dài trên 250 km từ xe tải sang tàu hỏa giúp giảm mạnh chi phí nhiên liệu và phát thải Scope 3.',
    example:
      'Moving 20 tonnes of electronics 500 km from factory to port via Rail Terminal instead of diesel truck cuts corridor emissions from 620 kg CO2e down to 220 kg CO2e (-64.5%).',
    exampleVi:
      'Vận chuyển 20 tấn linh kiện qua quãng đường 500 km tới cảng bằng Ga Đường sắt thay vì xe tải diesel giúp giảm phát thải từ 620 kg CO2e xuống còn 220 kg CO2e (-64.5%).',
    relatedConcepts: ['Intermodal Rail', 'Slow Steaming', 'EV Drayage', 'GLEC Intensity'],
    relatedConceptsVi: ['Đường sắt Liên vận', 'Giảm tốc độ tàu (Slow Steaming)', 'Xe đầu kéo điện', 'Hệ số phát thải GLEC'],
    commonMistakes: [
      'Defaulting to air freight for minor schedule buffers without checking Sea-Air or Rail-Sea intermodal carbon trade-offs.',
    ],
    commonMistakesVi: [
      'Lạm dụng máy bay chở hàng chỉ để bù vài ngày trễ sản xuất mà không tính toán phương án Rail-Sea hoặc tối ưu lịch tàu.',
    ],
    quiz: {
      question: 'According to GLEC Framework v3 factors, shifting 18 tonnes of inland freight from heavy diesel truck (62 gCO2e/t-km) to electric rail (22 gCO2e/t-km) reduces carbon intensity by roughly:',
      questionVi: 'Theo hệ số GLEC v3, chuyển 18 tấn hàng nội địa từ xe đầu kéo diesel (62 gCO2e/t-km) sang đường sắt (22 gCO2e/t-km) giúp giảm cường độ phát thải khoảng bao nhiêu?',
      options: ['10%', '65%', '98%'],
      optionsVi: ['10%', '65%', '98%'],
      correctIndex: 1,
      explanation: 'Dropping from 62 to 22 gCO2e/t-km cuts transport emissions by ~64.5% per tonne-kilometer.',
      explanationVi: 'Giảm từ 62 xuống 22 gCO2e/t-km giúp cắt giảm khoảng 64.5% lượng CO2e trên mỗi tấn-km.',
    },
  },
  {
    id: 'k_carbon_glec',
    title: 'Transport Carbon Accounting (GLEC v3 / ISO 14083)',
    titleVi: 'Đo lường Phát thải Vận tải (Chuẩn GLEC v3 / ISO 14083)',
    category: 'Green Logistics & CBAM',
    categoryVi: 'Logistics Xanh & CBAM',
    relatedBuildingId: 'freight_forwarder',
    definition:
      'ISO 14083 and the GLEC Framework v3 establish the global Well-to-Wheel (WTW) formula: Emissions (kg CO2e) = Cargo Mass (tonnes) × Distance (km) × Emission Intensity (gCO2e/t-km) ÷ 1,000.',
    definitionVi:
      'Tiêu chuẩn ISO 14083 và Khung GLEC v3 quy định công thức tính phát thải toàn vòng đời nhiên liệu (Well-to-Wheel): Phát thải (kg CO2e) = Khối lượng (tấn) × Quãng đường (km) × Hệ số phát thải (gCO2e/tấn-km) ÷ 1.000.',
    explanation:
      'Well-to-Wheel (WTW) accounting captures both fuel production/electricity generation (Well-to-Tank) and vehicle combustion (Tank-to-Wheel). Freight forwarders aggregate segment distances and energy consumption (MJ/t-km) across road, rail, sea, and transshipment hubs to report Scope 3 Category 4 & 9 GHG inventories.',
    explanationVi:
      'Phép đo Well-to-Wheel bao gồm cả phát thải từ khâu sản xuất nhiên liệu/điện năng lẫn khâu vận hành phương tiện. Đại lý Forwarder tổng hợp quãng đường và mức tiêu thụ năng lượng (MJ/tấn-km) qua từng chặng xe tải, tàu hỏa, tàu biển và bến bãi để lập báo cáo Scope 3 cho chủ hàng.',
    example:
      '18.45 tonnes of coffee shipped 10,800 km by ocean container vessel (16 gCO2e/t-km) generates ~3,188 kg CO2e on the sea leg — vs. over 106,000 kg CO2e if flown by air.',
    exampleVi:
      '18,45 tấn cà phê đi tàu biển 10.800 km (16 gCO2e/t-km) chỉ phát thải ~3.188 kg CO2e trên biển — thấp hơn rất nhiều so với hơn 106.000 kg CO2e nếu đi máy bay.',
    relatedConcepts: ['Well-to-Wheel (WTW)', 'Scope 3 Emissions', 'Tonne-Kilometer (t-km)', 'Energy Intensity (MJ)'],
    relatedConceptsVi: ['Chuỗi Well-to-Wheel', 'Phát thải Scope 3', 'Tấn-Kilômét (t-km)', 'Cường độ Năng lượng (MJ)'],
    commonMistakes: [
      'Counting only tailpipe fuel (Tank-to-Wheel) and ignoring upstream electricity/refining emissions required by ISO 14083.',
    ],
    commonMistakesVi: [
      'Chỉ tính khí thải ống xả (Tank-to-Wheel) mà bỏ qua phát thải sản xuất điện/nhiên liệu theo yêu cầu của ISO 14083.',
    ],
    quiz: {
      question: 'Under GLEC Framework v3, what inputs multiply together to compute transport kg CO2e?',
      questionVi: 'Theo khung GLEC v3, công thức tính kg CO2e vận tải nhân các đại lượng nào với nhau?',
      options: [
        'Invoice Value × Tariff Rate',
        'Cargo Weight (tonnes) × Distance (km) × Emission Factor (gCO2e/t-km) ÷ 1,000',
        'Container Length × Customs Fee',
      ],
      optionsVi: [
        'Trị giá hóa đơn × Thuế suất nhập khẩu',
        'Khối lượng hàng (tấn) × Quãng đường (km) × Hệ số phát thải (gCO2e/t-km) ÷ 1.000',
        'Chiều dài container × Phí lưu bãi',
      ],
      correctIndex: 1,
      explanation: 'Transport GHG emissions scale directly with tonne-kilometers (mass × distance) multiplied by the mode-specific WTW emission factor.',
      explanationVi: 'Phát thải vận tải tỷ lệ thuận với số tấn-kilômét (khối lượng × quãng đường) nhân với hệ số phát thải của từng phương thức.',
    },
  },
  {
    id: 'k_cbam_compliance',
    title: 'EU CBAM (Carbon Border Adjustment Mechanism)',
    titleVi: 'Cơ chế Điều chỉnh Biên giới Carbon EU (CBAM)',
    category: 'Green Logistics & CBAM',
    categoryVi: 'Logistics Xanh & CBAM',
    relatedBuildingId: 'customs',
    definition:
      'EU CBAM requires importers of carbon-intensive goods (steel, aluminum, cement, fertilizers, electricity, hydrogen) to declare verified embedded emissions and surrender CBAM certificates matching the EU ETS carbon price.',
    definitionVi:
      'Cơ chế CBAM của Liên minh Châu Âu yêu cầu nhà nhập khẩu các mặt hàng thâm dụng carbon (thép, nhôm, xi măng, phân bón, điện, hydro) phải khai báo lượng phát thải tích hợp đã kiểm toán và nộp chứng chỉ CBAM tương ứng với giá carbon EU ETS.',
    explanation:
      'If an exporter fails to share verified installation-level carbon intensity data before arrival at EU customs, the importer faces punitive EU default values and customs clearance delays. Under DDP, the Seller holds import clearance and CBAM exposure directly; under FOB/CIF, the Buyer acts as CBAM Declarant but depends on Seller’s verified emission report.',
    explanationVi:
      'Nếu nhà xuất khẩu không cung cấp báo cáo phát thải tích hợp hợp lệ trước khi hàng cập cảng EU, hải quan sẽ áp mức mặc định rất cao hoặc tạm giữ lô hàng. Với điều kiện DDP, Người bán trực tiếp chịu rủi ro thông quan CBAM; với FOB/CIF, Người mua khai báo nhưng phụ thuộc hoàn toàn vào dữ liệu của Người bán.',
    example:
      'A Vietnamese steel fastener shipment entering Rotterdam avoids €4,800 in punitive default carbon charges by submitting an accredited CBAM Embedded Emissions Declaration.',
    exampleVi:
      'Lô bu-lông thép xuất từ Việt Nam vào cảng Rotterdam tránh được khoản phụ thu carbon mặc định €4.800 nhờ nộp sớm Tờ khai Phát thải Tích hợp CBAM đã kiểm toán.',
    relatedConcepts: ['Embedded Emissions', 'EU ETS Certificates', 'CBAM Declarant', 'DDP Carbon Liability'],
    relatedConceptsVi: ['Phát thải tích hợp', 'Chứng chỉ EU ETS', 'Người khai báo CBAM', 'Trách nhiệm DDP'],
    commonMistakes: [
      'Signing DDP contracts into the EU without factoring CBAM certificate costs or accredited emissions verification into landed price.',
    ],
    commonMistakesVi: [
      'Ký hợp đồng DDP xuất sang EU nhưng quên tính chi phí chứng chỉ CBAM và kiểm toán phát thải vào giá bán.',
    ],
    quiz: {
      question: 'What happens if CBAM-covered goods arrive at an EU port without verified embedded emissions data?',
      questionVi: 'Điều gì xảy ra nếu lô hàng thuộc diện CBAM cập cảng EU mà thiếu dữ liệu phát thải đã xác minh?',
      options: [
        'EU Customs waives all tariffs automatically',
        'The shipment faces Customs Hold or punitive high default emission values and extra CBAM certificate costs',
        'It converts automatically from DDP to EXW',
      ],
      optionsVi: [
        'Hải quan EU miễn thuế tự động',
        'Lô hàng có nguy cơ bị giữ thông quan hoặc bị áp mức phát thải mặc định rất cao, tăng mạnh chi phí chứng chỉ CBAM',
        'Hợp đồng tự động chuyển từ DDP sang EXW',
      ],
      correctIndex: 1,
      explanation: 'Missing verified supplier data triggers EU Customs scrutiny and punitive default emission benchmarks.',
      explanationVi: 'Thiếu dữ liệu xác minh từ nhà máy sản xuất khiến nhà nhập khẩu chịu mức quy đổi phát thải mặc định bất lợi và nguy cơ chậm thông quan.',
    },
  },
  {
    id: 'k_reverse_circular',
    title: 'Reverse Logistics & Circular Supply Chains',
    titleVi: 'Logistics Ngược (Reverse Logistics) & Chuỗi cung ứng Tuần hoàn',
    category: 'Green Logistics & CBAM',
    categoryVi: 'Logistics Xanh & CBAM',
    relatedBuildingId: 'distribution',
    definition:
      'Reverse logistics orchestrates the return flow of reusable pallets, empty containers, warranty returns, and recyclable materials from Retail/Importer back to Distribution Centers and Factories.',
    definitionVi:
      'Logistics ngược tổ chức luồng vận chuyển quay đầu đối với pallet tái sử dụng, vỏ container rỗng, hàng bảo hành và phế liệu tái chế từ Bán lẻ / Nhà nhập khẩu quay về Trung tâm phân phối hoặc Nhà máy.',
    explanation:
      'Coordinating backhaul triangulation—matching empty return trucks or containers with reverse recycling loads—eliminates deadhead (empty) kilometers, slashes Scope 3 emissions, and recovers raw material value in circular manufacturing.',
    explanationVi:
      'Kết hợp vận tải hai chiều (Backhaul / Triangulation) giúp xe tải hoặc container không chạy rỗng chiều về, cắt giảm trực tiếp số km chạy không tải, giảm phát thải CO2e và thu hồi nguyên liệu tái chế cho sản xuất tuần hoàn.',
    example:
      'A retail distribution truck delivering finished goods to stores backhauls compacted cardboard and reusable Euro-pallets on the return trip, cutting round-trip empty running from 50% to 8%.',
    exampleVi:
      'Xe tải giao hàng đến hệ thống bán lẻ tận dụng chiều về chở pallet nhựa tuần hoàn và bao bì tái chế về Trung tâm phân phối, giảm tỷ lệ chạy rỗng hai chiều từ 50% xuống còn 8%.',
    relatedConcepts: ['Empty Backhaul Reduction', 'Container Triangulation', 'Circular Packaging', 'Extended Producer Responsibility'],
    relatedConceptsVi: ['Giảm chạy rỗng chiều về', 'Ghép vòng container', 'Bao bì tuần hoàn', 'Trách nhiệm mở rộng (EPR)'],
    commonMistakes: [
      'Dispatching empty containers and delivery trucks back to depot separately instead of matching reverse backhaul loads.',
    ],
    commonMistakesVi: [
      'Điều xe chạy rỗng quay về kho hoặc depot mà không ghép hàng thu hồi/tái chế trên cùng hành trình.',
    ],
    quiz: {
      question: 'How does backhaul load matching in reverse logistics reduce logistics carbon footprint?',
      questionVi: 'Việc ghép hàng chiều về (backhaul matching) trong logistics ngược giúp giảm phát thải carbon bằng cách nào?',
      options: [
        'It eliminates empty deadhead truck kilometers while recovering reusable assets',
        'It switches sea freight to express air freight',
        'It removes the Packing List requirement',
      ],
      optionsVi: [
        'Loại bỏ quãng đường xe chạy rỗng vô ích đồng thời thu hồi bao bì, vật tư tái sử dụng',
        'Chuyển hàng đường biển sang máy bay tốc hành',
        'Bỏ qua chứng từ Packing List',
      ],
      correctIndex: 0,
      explanation: 'Backhaul triangulation turns empty return legs into productive transport, maximizing fuel and carbon efficiency per tonne moved.',
      explanationVi: 'Ghép tải chiều về tận dụng chuyến xe quay đầu, tối đa hóa hiệu suất nhiên liệu và giảm phát thải trên mỗi tấn hàng.',
    },
  },
];

export const EXPORT_WORKFLOW: WorkflowStage[] = [
  {
    id: 'exp_1',
    order: 1,
    title: 'Inquiry & Quotation',
    process: 'export',
    purpose: 'Buyer requests price/terms; Seller issues Proforma Invoice with HS code, lead time, and proposed Incoterm.',
    responsibleParty: 'Exporter / Buyer',
    requiredInfo: ['Product specs', 'Target quantity', 'Preferred Incoterm & destination'],
    requiredDocuments: ['Request for Quotation (RFQ)', 'Proforma Invoice'],
    commonErrors: ['Quoting FOB or CIF without specifying the exact named port'],
    dependencies: ['None — initial commercial step'],
    nextStep: 'Sales Contract & Purchase Order',
  },
  {
    id: 'exp_2',
    order: 2,
    title: 'Sales Contract & Purchase Order',
    process: 'export',
    purpose: 'Legally locks unit price, Incoterm 2020 rule, payment method (e.g. L/C or T/T), and delivery schedule.',
    responsibleParty: 'Buyer & Seller',
    requiredInfo: ['Payment terms', 'Incoterm 2020 + Named Place', 'Latest shipment date'],
    requiredDocuments: ['Sales Contract', 'Purchase Order (PO)'],
    commonErrors: ['Mismatch between PO Incoterm and L/C payment terms'],
    dependencies: ['Quotation accepted'],
    nextStep: 'Production & Raw Material Sourcing',
  },
  {
    id: 'exp_3',
    order: 3,
    title: 'Production & QC Inspection',
    process: 'export',
    parallelGroup: 'Cargo Prep & Booking',
    purpose: 'Manufacture goods and verify quality compliance prior to export packing.',
    responsibleParty: 'Factory / Exporter',
    requiredInfo: ['BOM & production batch ID', 'Cargo Readiness Date (CRD)'],
    requiredDocuments: ['Manufacturing Work Order', 'QC Inspection Report'],
    commonErrors: ['Unverified production delays cascading into missed vessel cut-offs'],
    dependencies: ['Sales Contract & L/C opened (if applicable)'],
    nextStep: 'Export Packing & Marking',
  },
  {
    id: 'exp_4',
    order: 4,
    title: 'Carrier Space Booking',
    process: 'export',
    parallelGroup: 'Cargo Prep & Booking',
    purpose: 'Reserve vessel/flight capacity and empty container equipment based on CRD, weight, and CBM.',
    responsibleParty: 'Freight Forwarder (on behalf of Seller or Buyer depending on Incoterm)',
    requiredInfo: ['Cargo readiness date', 'Gross weight & CBM', 'Container type / Mode'],
    requiredDocuments: ['Booking Request', 'Booking Confirmation'],
    commonErrors: ['Booking wrong container size (20\' GP vs 40\' HC) or overlooking peak-season space shortages'],
    dependencies: ['Estimated Cargo Readiness Date confirmed'],
    nextStep: 'Export Packing & Shipping Instructions',
  },
  {
    id: 'exp_5',
    order: 5,
    title: 'Export Packing & Unitization',
    process: 'export',
    purpose: 'Pack cartons onto ISPM-15 pallets, apply shipping marks, weigh gross/net totals, and stage at Export Warehouse.',
    responsibleParty: 'Packaging Hub / Warehouse',
    requiredInfo: ['Exact carton count', 'Net & Gross weights', 'Pallet dimensions'],
    requiredDocuments: ['Packing List', 'ISPM-15 Certificate'],
    commonErrors: ['Packing List carton count not matching Commercial Invoice'],
    dependencies: ['Production QC passed'],
    nextStep: 'Shipping Instructions & Inland Drayage',
  },
  {
    id: 'exp_6',
    order: 6,
    title: 'Shipping Instructions (SI) & VGM',
    process: 'export',
    parallelGroup: 'Dispatch & Docs',
    purpose: 'Submit shipper/consignee details, cargo description, HS code, and SOLAS Verified Gross Mass (VGM) to carrier.',
    responsibleParty: 'Exporter / Freight Forwarder',
    requiredInfo: ['Shipper/Consignee/Notify Party', 'Container & Seal numbers', 'VGM weight'],
    requiredDocuments: ['Shipping Instructions (SI)', 'VGM Declaration'],
    commonErrors: ['Missing SI/VGM cut-off resulting in container shut-out from vessel'],
    dependencies: ['Booking Confirmation & Container stuffed'],
    nextStep: 'Export Customs Clearance',
  },
  {
    id: 'exp_7',
    order: 7,
    title: 'Inland Drayage & Export Customs',
    process: 'export',
    parallelGroup: 'Dispatch & Docs',
    purpose: 'Haul container to port/airport and obtain legal export clearance from Customs.',
    responsibleParty: 'Trucking Company & Customs Broker',
    requiredInfo: ['HS Code', 'FOB export value', 'Export license (if controlled)'],
    requiredDocuments: ['Commercial Invoice', 'Packing List', 'Export Customs Declaration', 'EIR'],
    commonErrors: ['Wrong HS code or document mismatch causing Customs Hold'],
    dependencies: ['Cargo packed & Carrier Booking confirmed'],
    nextStep: 'Port Handling & Vessel Loading',
  },
  {
    id: 'exp_8',
    order: 8,
    title: 'Port Handling, Loading & B/L Issuance',
    process: 'export',
    purpose: 'Gate-in at CY, load container onto vessel/aircraft, and issue official Bill of Lading or Air Waybill.',
    responsibleParty: 'Port Terminal & Shipping Line',
    requiredInfo: ['Customs Release', 'Stowage Bay Plan', 'On-Board date'],
    requiredDocuments: ['Bill of Lading (B/L) / AWB', 'Insurance Certificate (CIF/CIP)'],
    commonErrors: ['Late B/L issuance stalling bank L/C presentation'],
    dependencies: ['Export Customs Cleared & CY Gate-In before cut-off'],
    nextStep: 'Payment Settlement & Overseas Arrival',
  },
  {
    id: 'exp_9',
    order: 9,
    title: 'Trade Finance Settlement & Delivery',
    process: 'export',
    purpose: 'Present compliant shipping documents to bank/buyer for payment and track cargo to destination handover.',
    responsibleParty: 'Exporter, Bank & Freight Forwarder',
    requiredInfo: ['Clean document set', 'Vessel/Flight ETA'],
    requiredDocuments: ['Full Set B/L', 'Commercial Invoice', 'Certificate of Origin', 'Proof of Delivery'],
    commonErrors: ['L/C discrepancy delaying payment release'],
    dependencies: ['Transport Document issued On Board'],
    nextStep: 'Import Clearance at Destination',
  },
];

export const IMPORT_WORKFLOW: WorkflowStage[] = [
  {
    id: 'imp_1',
    order: 1,
    title: 'Purchase Planning & Supplier Selection',
    process: 'import',
    purpose: 'Forecast inventory demand, qualify overseas suppliers, and verify import tariff/regulatory requirements.',
    responsibleParty: 'Importer / Procurement',
    requiredInfo: ['Demand forecast', 'Target landed cost', 'Import permit rules'],
    requiredDocuments: ['Import Feasibility Sheet', 'Supplier Qualification'],
    commonErrors: ['Importing restricted items without checking destination import licenses first'],
    dependencies: ['Inventory replenishment trigger'],
    nextStep: 'Purchase Order & Contract',
  },
  {
    id: 'imp_2',
    order: 2,
    title: 'PO, Contract & Payment Arrangement',
    process: 'import',
    purpose: 'Issue Purchase Order, agree Incoterm 2020 responsibility, and open Letter of Credit or wire deposit.',
    responsibleParty: 'Importer & Issuing Bank',
    requiredInfo: ['Incoterm', 'HS Code', 'Payment instrument (L/C, T/T)'],
    requiredDocuments: ['Purchase Order', 'Sales Contract', 'L/C Application'],
    commonErrors: ['Agreeing to EXW without local export clearance capability'],
    dependencies: ['Supplier quote approved'],
    nextStep: 'Shipment Confirmation & Tracking',
  },
  {
    id: 'imp_3',
    order: 3,
    title: 'Shipment Tracking & Arrival Notice',
    process: 'import',
    parallelGroup: 'Pre-Arrival Prep',
    purpose: 'Monitor carrier milestone events and receive Arrival Notice prior to vessel/flight arrival.',
    responsibleParty: 'Freight Forwarder / Carrier',
    requiredInfo: ['Vessel/Flight ETA', 'Container number', 'Terminal location'],
    requiredDocuments: ['Arrival Notice', 'Pre-alert Document Set'],
    commonErrors: ['Ignoring Arrival Notice and losing free days at port'],
    dependencies: ['Vessel/Aircraft departed origin'],
    nextStep: 'Document Review & Customs Filing',
  },
  {
    id: 'imp_4',
    order: 4,
    title: 'Document Review & Customs Declaration',
    process: 'import',
    parallelGroup: 'Pre-Arrival Prep',
    purpose: 'Audit Invoice, Packing List, B/L, and Certificate of Origin for accuracy, then file Import Declaration.',
    responsibleParty: 'Licensed Customs Broker',
    requiredInfo: ['HS Tariff Code', 'Customs CIF Value', 'Origin preference'],
    requiredDocuments: ['Import Customs Declaration', 'Commercial Invoice', 'Packing List', 'Certificate of Origin', 'B/L'],
    commonErrors: ['Filing customs entry with wrong HS code or mismatched quantities'],
    dependencies: ['Pre-alert documents received'],
    nextStep: 'Duty Payment & Customs Release',
  },
  {
    id: 'imp_5',
    order: 5,
    title: 'Duty/Tax Settlement & Cargo Release',
    process: 'import',
    purpose: 'Pay assessed import duties and VAT/GST to obtain Customs Release and exchange B/L for Delivery Order.',
    responsibleParty: 'Importer / Customs Broker / Shipping Line',
    requiredInfo: ['Duty assessment', 'Freight & THC settlement'],
    requiredDocuments: ['Duty Receipt', 'Customs Release', 'Delivery Order (D/O)'],
    commonErrors: ['Delaying D/O pickup until port demurrage starts accruing'],
    dependencies: ['Customs examination cleared & carrier charges paid'],
    nextStep: 'Inland Haulage & Warehouse Receiving',
  },
  {
    id: 'imp_6',
    order: 6,
    title: 'Inland Transport, Receiving & Inspection',
    process: 'import',
    purpose: 'Dray container from port to Importer Warehouse, verify seal & carton counts, and sign POD.',
    responsibleParty: 'Trucking Company & Importer Warehouse',
    requiredInfo: ['Container seal number', 'Receiving dock slot', 'Empty return depot'],
    requiredDocuments: ['Delivery Order (D/O)', 'Equipment Interchange Receipt (EIR)', 'Proof of Delivery (POD)'],
    commonErrors: ['Returning empty container late and incurring Detention fees'],
    dependencies: ['Delivery Order issued'],
    nextStep: 'Inventory Put-Away & Final Distribution',
  },
];

export const TRADE_DOCUMENTS: TradeDocument[] = [
  {
    id: 'doc_po',
    name: 'Purchase Order (PO)',
    shortCode: 'PO',
    category: 'Commercial',
    issuer: 'Buyer / Importer',
    purpose: 'Formal commercial order specifying SKU quantities, unit price, Incoterm 2020, and required delivery date.',
    keyFields: [
      { label: 'PO Number', sampleValue: 'PO-2026-8841' },
      { label: 'Buyer / Seller', sampleValue: 'Nordic Retail GmbH ← Pacific Manufacturing Ltd.' },
      { label: 'Incoterm', sampleValue: 'FOB Ningbo Port (Incoterms 2020)', editable: true, hint: 'Always state Incoterm + Named Place + 2020' },
      { label: 'Quantity & Price', sampleValue: '1,000 Cartons @ $42.00 = $42,000.00' },
    ],
    relatedProcesses: ['Export Stage 2', 'Import Stage 2'],
  },
  {
    id: 'doc_ci',
    name: 'Commercial Invoice',
    shortCode: 'CI',
    category: 'Commercial',
    issuer: 'Seller / Exporter',
    purpose: 'Primary customs valuation and payment document detailing sold goods, HS code, unit value, and Incoterm.',
    keyFields: [
      { label: 'Invoice No.', sampleValue: 'INV-8841-A' },
      { label: 'HS Code', sampleValue: '8504.40.99', editable: true, hint: '6+ digit Harmonized Tariff code' },
      { label: 'Total Quantity', sampleValue: '1,000 Cartons (10,000 pcs)' },
      { label: 'Total Customs Value', sampleValue: 'USD 42,000.00 (FOB)' },
    ],
    relatedProcesses: ['Export Clearance', 'Import Customs Valuation', 'L/C Negotiation'],
  },
  {
    id: 'doc_pl',
    name: 'Packing List',
    shortCode: 'PL',
    category: 'Commercial',
    issuer: 'Seller / Warehouse',
    purpose: 'Itemizes physical carton counts, palletization, net/gross weight (kg), and cubic volume (CBM) without pricing.',
    keyFields: [
      { label: 'Total Packages', sampleValue: '1,000 Cartons on 20 ISPM-15 Pallets', editable: true, hint: 'Must match Commercial Invoice & B/L!' },
      { label: 'Gross Weight', sampleValue: '14,200 kg' },
      { label: 'Net Weight', sampleValue: '13,100 kg' },
      { label: 'Volume', sampleValue: '58.4 CBM' },
    ],
    relatedProcesses: ['Warehouse Consolidation', 'Customs Inspection', 'B/L Verification'],
  },
  {
    id: 'doc_bl',
    name: 'Bill of Lading (B/L)',
    shortCode: 'B/L',
    category: 'Transport',
    issuer: 'Ocean Carrier / Shipping Line',
    purpose: 'Serves three legal functions: (1) Receipt of cargo on board, (2) Contract of carriage, and (3) Negotiable Document of Title.',
    keyFields: [
      { label: 'B/L Number', sampleValue: 'MAEU99284710' },
      { label: 'Shipped On Board Date', sampleValue: '2026-11-28', editable: true, hint: 'Critical for L/C compliance' },
      { label: 'Vessel / Voyage', sampleValue: 'MV PACIFIC HORIZON / V.204E' },
      { label: 'Container / Seal No.', sampleValue: 'MSKU4829104 / SEAL-984210' },
    ],
    relatedProcesses: ['Port Loading', 'L/C Bank Presentation', 'Import D/O Release'],
  },
  {
    id: 'doc_awb',
    name: 'Air Waybill (MAWB / HAWB)',
    shortCode: 'AWB',
    category: 'Transport',
    issuer: 'Airline / Air Freight Forwarder',
    purpose: 'Non-negotiable air transport contract and receipt showing actual vs chargeable weight and airport routing.',
    keyFields: [
      { label: 'AWB Number', sampleValue: '176-48291034' },
      { label: 'Origin / Dest Airport', sampleValue: 'PVG → FRA' },
      { label: 'Chargeable Weight', sampleValue: '620.0 kg (Volumetric)', editable: true, hint: 'Max of Actual vs Volumetric' },
      { label: 'Handling Code', sampleValue: 'PIL (Pharmaceutical Cold Chain 2–8°C)' },
    ],
    relatedProcesses: ['Air Cargo Acceptance', 'Import Airport Release'],
  },
  {
    id: 'doc_co',
    name: 'Certificate of Origin (C/O)',
    shortCode: 'C/O',
    category: 'Customs & Regulatory',
    issuer: 'Chamber of Commerce / Customs',
    purpose: 'Certifies country of manufacture to determine duty rates and qualify for Free Trade Agreement tariff reductions.',
    keyFields: [
      { label: 'Origin Criteria', sampleValue: 'Wholly Obtained / Regional Value Content ≥ 40%' },
      { label: 'HS Classification', sampleValue: '8504.40' },
      { label: 'Issuing Authority Stamp', sampleValue: 'Chamber Stamp #CC-44102' },
    ],
    relatedProcesses: ['Export Compliance', 'Preferential Duty Claim'],
  },
  {
    id: 'doc_customs',
    name: 'Customs Declaration (SAD)',
    shortCode: 'SAD',
    category: 'Customs & Regulatory',
    issuer: 'Licensed Customs Broker',
    purpose: 'Official electronic declaration submitted to Customs reporting HS code, origin, valuation, and calculated duty/VAT.',
    keyFields: [
      { label: 'Entry Type', sampleValue: 'IM4 — Consumption Import' },
      { label: 'Tariff Code', sampleValue: '8504.40.99.00', editable: true },
      { label: 'Assessed Duty + VAT', sampleValue: 'Duty 3.5% ($1,592) + VAT 19% ($8,948)' },
    ],
    relatedProcesses: ['Export Clearance', 'Import Customs Release'],
  },
  {
    id: 'doc_ins',
    name: 'Marine Insurance Certificate',
    shortCode: 'INS',
    category: 'Financial & Insurance',
    issuer: 'Marine Insurance Provider',
    purpose: 'Evidences transit cargo coverage (Clause A, B, or C) for 110% of CIF/CIP invoice value.',
    keyFields: [
      { label: 'Coverage Clause', sampleValue: 'Institute Cargo Clauses (A) — All Risk', editable: true },
      { label: 'Insured Value', sampleValue: 'USD 46,200.00 (110% of Invoice)' },
      { label: 'Claim Payable At', sampleValue: 'Destination Port / Buyer Location' },
    ],
    relatedProcesses: ['CIF/CIP Seller Obligation', 'Transit Damage Claim'],
  },
  {
    id: 'doc_booking',
    name: 'Booking Confirmation',
    shortCode: 'BC',
    category: 'Transport',
    issuer: 'Shipping Line / Forwarder',
    purpose: 'Confirms reserved vessel/flight space, container pickup depot, CY cut-off, and SI deadline.',
    keyFields: [
      { label: 'Booking Ref', sampleValue: 'BKG-774129' },
      { label: 'Equipment', sampleValue: '1 × 40\' HC Container' },
      { label: 'CY Cut-Off', sampleValue: '2026-11-26 17:00 Local' },
    ],
    relatedProcesses: ['Export Stage 4', 'Empty Pickup'],
  },
  {
    id: 'doc_si',
    name: 'Shipping Instructions (SI)',
    shortCode: 'SI',
    category: 'Transport',
    issuer: 'Exporter / Shipper',
    purpose: 'Instructs carrier on exact Shipper, Consignee, Notify Party, cargo description, and container seal to print on B/L.',
    keyFields: [
      { label: 'Consignee', sampleValue: 'To Order of Issuing Bank (L/C)' },
      { label: 'VGM Verified Mass', sampleValue: '18,050 kg (Cargo + Tare)' },
    ],
    relatedProcesses: ['Export Stage 6', 'B/L Drafting'],
  },
  {
    id: 'doc_swb',
    name: 'Sea Waybill (SWB)',
    shortCode: 'SWB',
    category: 'Transport',
    issuer: 'Ocean Carrier',
    purpose: 'Non-negotiable sea receipt allowing faster cargo release at destination without presenting paper originals.',
    keyFields: [
      { label: 'Waybill Ref', sampleValue: 'SWB-330918' },
      { label: 'Release Mode', sampleValue: 'Express / Surrendered — No Original Required' },
    ],
    relatedProcesses: ['Trusted Open-Account Shipments'],
  },
  {
    id: 'doc_sc',
    name: 'Sales Contract',
    shortCode: 'SC',
    category: 'Commercial',
    issuer: 'Exporter & Importer',
    purpose: 'Bilateral legal agreement defining specifications, warranties, Incoterms 2020, dispute resolution, and force majeure.',
    keyFields: [
      { label: 'Contract Ref', sampleValue: 'SC-2026-119' },
      { label: 'Governing Law', sampleValue: 'CISG / ICC Arbitration' },
    ],
    relatedProcesses: ['Export Stage 2', 'Import Stage 2'],
  },
  {
    id: 'doc_an',
    name: 'Arrival Notice (A/N)',
    shortCode: 'A/N',
    category: 'Transport',
    issuer: 'Destination Carrier / Forwarder',
    purpose: 'Notifies consignee of vessel/flight ETA, port terminal location, and destination charges payable prior to D/O.',
    keyFields: [
      { label: 'Vessel ETA', sampleValue: '2026-12-14 06:00' },
      { label: 'Free Time Expires', sampleValue: '2026-12-19 (5 Days CY Free Time)' },
    ],
    relatedProcesses: ['Import Stage 3'],
  },
  {
    id: 'doc_do',
    name: 'Delivery Order (D/O)',
    shortCode: 'D/O',
    category: 'Transport',
    issuer: 'Carrier / Port Agent',
    purpose: 'Authorizes the port terminal to physically release the container to the importer’s trucker after B/L surrender.',
    keyFields: [
      { label: 'D/O PIN / Ref', sampleValue: 'DO-559102-REL' },
      { label: 'Valid Until', sampleValue: '2026-12-18 23:59' },
    ],
    relatedProcesses: ['Import Stage 5', 'Port Gate-Out'],
  },
  {
    id: 'doc_pod',
    name: 'Proof of Delivery (POD)',
    shortCode: 'POD',
    category: 'Transport',
    issuer: 'Trucker / Receiving Warehouse',
    purpose: 'Signed handoff confirmation proving goods arrived at destination in good order (or noting shortages/damage).',
    keyFields: [
      { label: 'Receiver Signature', sampleValue: 'Signed — Clean, Seal #984210 Intact' },
      { label: 'Delivery Timestamp', sampleValue: '2026-12-16 14:22' },
    ],
    relatedProcesses: ['Import Stage 6', 'Last-Mile Completion'],
  },
  {
    id: 'doc_cbam',
    name: 'CBAM Embedded Emissions Declaration',
    nameVi: 'Tờ khai Phát thải Tích hợp CBAM (EU Carbon Border)',
    shortCode: 'CBAM',
    category: 'Green Compliance & Customs',
    categoryVi: 'Tuân thủ Xanh & Hải quan',
    issuer: 'Exporter Manufacturer / Accredited Verifier',
    issuerVi: 'Nhà máy Xuất khẩu / Tổ chức Kiểm toán Carbon',
    purpose: 'Certifies direct (Scope 1) and indirect (Scope 2) embedded greenhouse gas emissions per tonne of covered export goods (steel, aluminum, cement, etc.) for EU import customs clearance.',
    purposeVi: 'Chứng nhận lượng khí nhà kính tích hợp trực tiếp (Scope 1) và gián tiếp (Scope 2) trên mỗi tấn hàng thuộc diện điều chỉnh biên giới carbon (thép, nhôm, xi măng...) để thông quan vào EU.',
    keyFields: [
      { label: 'CN / HS Code', sampleValue: '7318.15.95 (Steel Fasteners)' },
      { label: 'Specific Embedded Emissions', sampleValue: '1.42 tCO2e / tonne', editable: true, hint: 'Must be backed by accredited installation audit' },
      { label: 'Production Route', sampleValue: 'EAF Electric Arc Furnace (85% Scrap)' },
      { label: 'Verifier Accreditation Ref', sampleValue: 'ISO-14065-EU-2026-991' },
    ],
    relatedProcesses: ['Export Compliance', 'EU Import Customs Clearance', 'Carbon Accounting'],
  },
];

export const DISCREPANCY_SCENARIOS: DiscrepancyScenario[] = [
  {
    id: 'disc_qty_mismatch',
    title: 'Case 01: Carton Count Mismatch Before Customs & L/C',
    description:
      'Compare the Exporter’s Commercial Invoice against the Warehouse Packing List before submitting to Customs and the Bank.',
    docA: {
      name: 'Commercial Invoice (INV-8841)',
      fields: {
        'Shipper': 'Apex Electronics Mfg.',
        'Product': 'Smart Industrial Sensors',
        'Quantity': '1,000 Cartons',
        'Total Value': 'USD 42,000.00',
        'Incoterm': 'CIF Rotterdam (Incoterms 2020)',
      },
    },
    docB: {
      name: 'Packing List (PL-8841)',
      fields: {
        'Shipper': 'Apex Electronics Mfg.',
        'Product': 'Smart Industrial Sensors',
        'Quantity': '950 Cartons (19 Pallets)',
        'Gross Weight': '13,490 kg',
        'Reference': 'INV-8841',
      },
    },
    question: 'What critical discrepancy will trigger an immediate Customs Hold and Bank L/C refusal?',
    options: [
      'The Commercial Invoice uses CIF instead of EXW',
      'Quantity mismatch: Commercial Invoice states 1,000 cartons while Packing List states 950 cartons (50 cartons unaccounted)',
      'The Packing List does not list the unit price',
    ],
    correctIndex: 1,
    explanation:
      'Packing Lists intentionally omit pricing, which is normal. However, a 50-carton quantity discrepancy (1,000 vs 950) causes Customs to halt clearance for suspected smuggling/under-reporting and triggers an automatic UCP 600 L/C bank refusal.',
    xpReward: 120,
  },
  {
    id: 'disc_lc_incoterm',
    title: 'Case 02: L/C Insurance & On-Board Date Conflict',
    description:
      'Audit the Bill of Lading against the Marine Insurance Certificate for a CIF shipment financed by Letter of Credit.',
    docA: {
      name: 'Bill of Lading (MAEU992847)',
      fields: {
        'On-Board Date': '2026-11-28',
        'Freight Term': 'Freight Prepaid',
        'Cargo Value': 'See Invoice ($50,000)',
        'Port of Discharge': 'Hamburg, Germany',
      },
    },
    docB: {
      name: 'Insurance Certificate (INS-4410)',
      fields: {
        'Issue Date': '2026-12-01',
        'Coverage': 'Institute Cargo Clauses (C)',
        'Insured Amount': 'USD 55,000.00 (110%)',
        'Destination': 'Hamburg, Germany',
      },
    },
    question: 'Why will the Negotiating Bank reject this Insurance Certificate under UCP 600?',
    options: [
      'Insured amount is 110% of the invoice value',
      'Insurance Certificate Issue Date (Dec 1) is AFTER the On-Board Date (Nov 28) — cargo sailed uninsured for 3 days!',
      'Clause C is used on a CIF shipment',
    ],
    correctIndex: 1,
    explanation:
      'Under UCP 600 Article 28, an insurance document must not bear an effective date later than the date of shipment (On-Board Date) unless it explicitly states coverage took effect on or before shipment.',
    xpReward: 140,
  },
  {
    id: 'disc_hs_origin',
    title: 'Case 03: HS Tariff & Origin Classification Conflict',
    description:
      'Inspect the Customs Declaration against the Certificate of Origin before port gate-in.',
    docA: {
      name: 'Customs Declaration (SAD-109)',
      fields: {
        'HS Code': '8504.40 (Static Converters)',
        'Declared Origin': 'Vietnam',
        'Duty Claimed': '0% Preferential FTA',
        'Gross Weight': '8,400 kg',
      },
    },
    docB: {
      name: 'Certificate of Origin (CO-558)',
      fields: {
        'HS Code': '7308.90 (Steel Structures)',
        'Country of Origin': 'Vietnam',
        'Gross Weight': '8,400 kg',
        'Chamber Signature': 'Verified',
      },
    },
    question: 'What happens if this pair is submitted to Import Customs?',
    options: [
      'Customs automatically approves the 0% duty rate',
      'Customs places an immediate HS Classification Hold because the Declaration HS code (8504.40) contradicts the C/O HS code (7308.90)',
      'The shipping line upgrades the container to a Reefer',
    ],
    correctIndex: 1,
    explanation:
      'To claim preferential FTA duty relief, the 6-digit HS code on the Certificate of Origin must align with the Customs Declaration and Commercial Invoice.',
    xpReward: 130,
  },
];
