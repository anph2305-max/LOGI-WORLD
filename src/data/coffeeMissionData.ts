import { CoffeeMissionStep } from '../types/logistics';

export const COFFEE_PO_DETAILS = {
  poNumber: 'PO-DE-2026-8842',
  sellerVi: 'Công ty CP Xuất khẩu Cà phê Tây Nguyên (Highland Bean Vietnam JSC)',
  sellerEn: 'Highland Bean Vietnam JSC (Ho Chi Minh City)',
  buyerVi: 'Hanseatic Coffee Roasters GmbH (Hamburg, Đức)',
  buyerEn: 'Hanseatic Coffee Roasters GmbH (Hamburg, Germany)',
  commodityVi: 'Cà phê nhân xanh Robusta & Arabica sơ chế (HS 0901.11)',
  commodityEn: 'Green Coffee Beans — Robusta & Arabica Grade 1 (HS 0901.11)',
  quantityVi: '300 bao đay (60 kg/bao) · Xếp trên 10 pallet chuẩn xuất khẩu',
  quantityEn: '300 Jute Bags (60 kg/bag) · Palletized on 10 export pallets',
  netWeightKg: 18000,
  grossWeightKg: 18450,
  volumeCbm: 27.6,
  cargoValueUsd: 54000,
  targetDeliveryDays: 28,
  paymentTerm: 'Irrevocable Sight L/C (UCP 600)',
};

export const COFFEE_MISSION_STEPS: CoffeeMissionStep[] = [
  {
    stepNumber: 1,
    id: 'step_1_po',
    titleVi: '1. Kiểm tra Đơn đặt hàng (Review Purchase Order)',
    titleEn: '1. Review Purchase Order',
    objectiveVi: 'Xác nhận thông tin người mua tại Đức, giá trị lô hàng $54,000 và điều khoản thanh toán L/C.',
    objectiveEn: 'Confirm the German buyer details, $54,000 order value, and Sight L/C payment terms.',
    briefVi:
      'Khách hàng Hanseatic Coffee Roasters (Hamburg) vừa gửi PO-DE-2026-8842 mua 18 tấn cà phê nhân xanh trị giá $54,000 USD, giao trong vòng 28 ngày. Hãy rà soát PO trước khi lập kế hoạch xuất khẩu.',
    briefEn:
      'Buyer Hanseatic Coffee Roasters (Hamburg) issued PO-DE-2026-8842 for 18 MT of green coffee beans valued at $54,000 USD with a 28-day target window. Verify PO baselines before planning.',
    worldFocusBuilding: 'freight_forwarder',
    targetSegmentIndex: 0,
    actionType: 'review',
    confirmLabelVi: 'Xác nhận PO hợp lệ & Khởi động kế hoạch',
    confirmLabelEn: 'Confirm Valid PO & Start Planning',
  },
  {
    stepNumber: 2,
    id: 'step_2_cargo',
    titleVi: '2. Kiểm tra Thông số Hàng hóa (Inspect Cargo Info)',
    titleEn: '2. Inspect Cargo Information',
    objectiveVi: 'Đánh giá trọng lượng 18,450 kg, thể tích 27.6 CBM và yêu cầu chống ẩm cho cà phê nhân.',
    objectiveEn: 'Verify 18,450 kg gross weight, 27.6 CBM volume, and moisture protection needs.',
    briefVi:
      'Tại Nhà máy & Đóng gói, 300 bao đay cà phê nhân (Gross: 18,450 kg, 27.6 CBM) dễ hút ẩm và bị nấm mốc (ochratoxin) nếu thông gió kém hoặc đọng hơi nước trên biển. Kiểm tra QC độ ẩm ≤ 12.5% đạt chuẩn.',
    briefEn:
      'At the Factory & Packaging station, 300 jute bags (18,450 kg gross, 27.6 CBM) are sensitive to condensation ("container rain") on sea voyages. QC confirms 12.2% moisture content.',
    worldFocusBuilding: 'factory',
    targetSegmentIndex: 0,
    actionType: 'review',
    confirmLabelVi: 'Xác nhận QC đạt chuẩn (Độ ẩm 12.2%, 18.45 tấn)',
    confirmLabelEn: 'Confirm QC Passed (12.2% Moisture, 18.45 MT)',
  },
  {
    stepNumber: 3,
    id: 'step_3_incoterm',
    titleVi: '3. Lựa chọn Điều kiện Incoterms 2020',
    titleEn: '3. Select Incoterm 2020 Rule',
    objectiveVi: 'Chọn điều kiện Incoterm cân bằng trách nhiệm, bảo hiểm và chi phí cho lô hàng xuất biển.',
    objectiveEn: 'Choose an Incoterm balancing seller export scope, insurance, and ocean cost.',
    briefVi:
      'Người mua Đức đề xuất bạn thu xếp vận tải biển tới Hamburg. Lựa chọn Incoterm của bạn sẽ cập nhật trực tiếp ranh giới chi phí & chuyển giao rủi ro trên mô hình 3D.',
    briefEn:
      'The German buyer asks you to arrange ocean freight to Hamburg. Your chosen Incoterm will immediately update cost and risk boundaries in the 3D world.',
    worldFocusBuilding: 'freight_forwarder',
    targetSegmentIndex: 0,
    actionType: 'choice',
    choices: [
      {
        id: 'inc_cif',
        labelVi: 'CIF Hamburg (Cost, Insurance and Freight) — Khuyến nghị',
        labelEn: 'CIF Hamburg (Cost, Insurance and Freight) — Recommended',
        detailVi: 'Người bán thuê tàu đến Hamburg & mua bảo hiểm hàng hải; rủi ro chuyển sang người mua khi hàng lên tàu tại Cảng Cát Lái.',
        detailEn: 'Seller pays ocean freight to Hamburg & marine insurance; risk transfers upon loading onboard at origin port.',
        costDeltaUsd: 0,
        timeDeltaDays: 0,
        riskDelta: -10,
        qualityScoreDelta: 10,
        isOptimal: true,
        incotermOverride: 'CIF',
        feedbackVi:
          'Xuất sắc! CIF phù hợp nhất với hợp đồng đường biển khi người mua yêu cầu người bán lo cước tàu & bảo hiểm đến cảng Hamburg, trong khi rủi ro của bạn chấm dứt ngay khi hàng xếp lên tàu.',
        feedbackEn:
          'Optimal selection! CIF satisfies the buyer’s request for ocean freight & insurance to Hamburg while transferring transit risk to the buyer once loaded onboard.',
      },
      {
        id: 'inc_fob',
        labelVi: 'FOB Ho Chi Minh Port (Free On Board)',
        labelEn: 'FOB Ho Chi Minh Port (Free On Board)',
        detailVi: 'Chỉ lo nội địa & xếp hàng lên tàu; người mua tự thuê tàu biển và mua bảo hiểm.',
        detailEn: 'Seller handles inland haulage and vessel loading; buyer books main ocean carriage.',
        costDeltaUsd: -1650,
        timeDeltaDays: 2,
        riskDelta: 5,
        qualityScoreDelta: 2,
        incotermOverride: 'FOB',
        feedbackVi:
          'Hợp lệ cho container đường biển nhưng người mua phải mất thêm 2 ngày tự đặt tàu từ Đức vì họ mong muốn bạn lo cước chính.',
        feedbackEn:
          'Valid for ocean cargo, though the buyer loses 2 days arranging ocean space from Germany after expecting seller-booked carriage.',
      },
      {
        id: 'inc_ddp',
        labelVi: 'DDP Hamburg Warehouse (Delivered Duty Paid)',
        labelEn: 'DDP Hamburg Warehouse (Delivered Duty Paid)',
        detailVi: 'Người bán gánh toàn bộ rủi ro suốt tuyến biển, thông quan nhập khẩu Đức và nộp thuế tại EU.',
        detailEn: 'Seller bears full transit risk plus German import customs clearance and EU VAT/duties.',
        costDeltaUsd: 2450,
        timeDeltaDays: 3,
        riskDelta: 25,
        qualityScoreDelta: -12,
        incotermOverride: 'DDP',
        feedbackVi:
          'Rủi ro cao! Xuất DDP sang Đức buộc doanh nghiệp Việt Nam phải đăng ký mã số EORI tại EU và chịu trách nhiệm thông quan nhập khẩu nước ngoài.',
        feedbackEn:
          'High risk! Exporting DDP to Germany exposes a Vietnamese exporter to EU EORI registration and foreign import tax liability.',
      },
    ],
  },
  {
    stepNumber: 4,
    id: 'step_4_mode',
    titleVi: '4. Chọn Phương thức Vận tải (Transport Mode)',
    titleEn: '4. Choose Transport Mode',
    objectiveVi: 'Lựa chọn phương thức vận tải tối ưu giữa chi phí, trọng lượng 18.45 tấn và thời hạn 28 ngày.',
    objectiveEn: 'Select the optimal transport mode for 18.45 MT within a 28-day delivery budget.',
    briefVi:
      'Lô hàng nặng 18,450 kg, trị giá $54,000 (~$3/kg) và hạn giao 28 ngày. Lựa chọn phương thức sẽ tự động vẽ lại tuyến đường và phương tiện di chuyển trên bản đồ 3D.',
    briefEn:
      'With 18,450 kg cargo ($3/kg) and a 28-day window, your chosen mode updates the active 3D route and vehicles immediately.',
    worldFocusBuilding: 'truck_terminal',
    targetSegmentIndex: 0,
    actionType: 'choice',
    choices: [
      {
        id: 'mode_sea',
        labelVi: 'Đường biển (Sea Freight FCL) — Khuyến nghị',
        labelEn: 'Ocean Freight (Sea FCL) — Recommended',
        detailVi: 'Chi phí ~$2,950/cont, thời gian 23 ngày, phù hợp hàng nông sản nặng 18.45 tấn.',
        detailEn: 'Cost-effective ~$2,950/container, ~23 days transit, ideal for heavy 18.45 MT agricultural cargo.',
        costDeltaUsd: 0,
        timeDeltaDays: 0,
        riskDelta: -5,
        qualityScoreDelta: 10,
        isOptimal: true,
        modeOverride: 'sea',
        feedbackVi:
          'Chuẩn xác! Hàng cà phê nhân giá trị/kg vừa phải và nặng 18.45 tấn nên vận chuyển đường biển FCL là tối ưu nhất về kinh tế.',
        feedbackEn:
          'Correct! Dense coffee beans at ~$3/kg require Ocean FCL to protect gross margin while easily meeting the 28-day target.',
      },
      {
        id: 'mode_air',
        labelVi: 'Đường hàng không (Air Cargo)',
        labelEn: 'Air Freight (Cargo Aircraft)',
        detailVi: 'Nhanh (4 ngày) nhưng cước bay cho 18.45 tấn tốn hơn $38,000 — vượt quá 70% giá trị hàng.',
        detailEn: 'Ultra-fast (4 days) but air freight for 18.45 MT exceeds $38,000 — wiping out profit.',
        costDeltaUsd: 35000,
        timeDeltaDays: -18,
        riskDelta: 10,
        qualityScoreDelta: -15,
        modeOverride: 'air',
        feedbackVi:
          'Sai lầm chi phí nghiêm trọng! Máy bay chỉ dùng cho hàng mẫu hoặc linh kiện khẩn cấp; chở 18.45 tấn cà phê bằng máy bay làm lỗ nặng.',
        feedbackEn:
          'Severe cost mistake! Air freight for 18.45 MT of commodity coffee destroys the entire shipment margin.',
      },
      {
        id: 'mode_rail',
        labelVi: 'Đường sắt Liên vận kết hợp (Multimodal Rail)',
        labelEn: 'Intermodal Rail Corridor',
        detailVi: 'Chi phí trung bình cao hơn biển (~+$1,800) và phát sinh thêm thao tác chuyển tải biên giới.',
        detailEn: 'Higher inland rail surcharge (+$1,800) with extra border gauge transloading.',
        costDeltaUsd: 1800,
        timeDeltaDays: -2,
        riskDelta: 5,
        qualityScoreDelta: 0,
        modeOverride: 'rail',
        feedbackVi:
          'Khả thi về kỹ thuật nhưng tốn thêm phí chuyển tải ga liên vận so với đi thẳng từ Cảng biển.',
        feedbackEn:
          'Operationally feasible, though extra rail terminal transfers add unnecessary cost compared to direct ocean FCL.',
      },
    ],
  },
  {
    stepNumber: 5,
    id: 'step_5_container',
    titleVi: '5. Chọn Loại Container (Container Equipment)',
    titleEn: '5. Choose Container Equipment',
    objectiveVi: 'Chọn container phù hợp tải trọng 18,450 kg, thể tích 27.6 CBM và đặc tính chống ẩm.',
    objectiveEn: 'Select equipment matching 18,450 kg payload, 27.6 CBM volume, and moisture safety.',
    briefVi:
      'Thông số lô hàng: 18,450 kg / 27.6 CBM (10 pallet). Container 20\' GP có tải trọng tối đa ~21.7 tấn và dung tích 33.2 CBM; Container 40\' GP có dung tích 67.7 CBM.',
    briefEn:
      'Cargo metrics: 18,450 kg / 27.6 CBM (10 pallets). A 20\' GP holds up to ~21.7 MT & 33.2 CBM; a 40\' GP holds 67.7 CBM.',
    worldFocusBuilding: 'container_yard',
    targetSegmentIndex: 1,
    actionType: 'choice',
    choices: [
      {
        id: 'cont_20gp',
        labelVi: '1×20\' GP (kèm túi hút ẩm & giấy Kraft lót vách) — Khuyến nghị',
        labelEn: '1×20\' GP + Desiccant Bags & Kraft Liner — Recommended',
        detailVi: 'Vừa khít 27.6/33.2 CBM và dưới giới hạn tải 21.7 tấn, tiết kiệm 40% cước so với 40\' GP.',
        detailEn: 'Optimal 83% cubic fill (27.6/33.2 CBM) within payload limit, saving ~40% vs 40\' GP.',
        costDeltaUsd: 120,
        timeDeltaDays: 0,
        riskDelta: -10,
        qualityScoreDelta: 10,
        isOptimal: true,
        containerOverride: "20' GP",
        feedbackVi:
          'Chính xác! Cà phê là hàng nặng (high density): 18.45 tấn vừa đẹp trong 1 container 20\' GP, kèm túi hút ẩm chống đọng sương bảo vệ chất lượng tuyệt đối.',
        feedbackEn:
          'Spot on! Coffee is weight-dense cargo: 18.45 MT fits cleanly inside a single 20\' GP with desiccant moisture protection.',
      },
      {
        id: 'cont_40hc',
        labelVi: '1×40\' HC (High Cube Dry Container)',
        labelEn: '1×40\' HC (High Cube Dry Container)',
        detailVi: 'Dư thừa 60% thể tích trống làm bao cà phê dễ xê dịch và tăng cước biển thêm $1,150.',
        detailEn: 'Wastes 60% container space, increases shifting risk, and adds $1,150 ocean freight.',
        costDeltaUsd: 1150,
        timeDeltaDays: 0,
        riskDelta: 5,
        qualityScoreDelta: -4,
        containerOverride: "40' HC",
        feedbackVi:
          'Lãng phí cước và khoảng trống! Trọng lượng 18.45 tấn không cần thể tích tới 76 CBM của 40\' HC.',
        feedbackEn:
          'Over-sized equipment! Paying for a 40\' HC wastes 60% space and $1,150 in ocean freight.',
      },
      {
        id: 'cont_reefer',
        labelVi: '1×20\' Reefer (Container lạnh chạy điện)',
        labelEn: '1×20\' Reefer (Active Refrigerated Container)',
        detailVi: 'Không cần thiết cho cà phê nhân khô, đội cước + phí cắm điện bãi CY thêm $1,650.',
        detailEn: 'Unnecessary active cooling for dry green beans; adds $1,650 freight & CY power fees.',
        costDeltaUsd: 1650,
        timeDeltaDays: 1,
        riskDelta: 5,
        qualityScoreDelta: -8,
        containerOverride: 'Reefer',
        feedbackVi:
          'Cà phê nhân khô không yêu cầu cấp đông/làm lạnh chủ động — dùng Reefer gây tốn kém không cần thiết.',
        feedbackEn:
          'Dry green coffee beans do not require active refrigeration — using a Reefer adds unnecessary cost.',
      },
    ],
  },
  {
    stepNumber: 6,
    id: 'step_6_forwarder',
    titleVi: '6. Phối hợp với Đại lý Giao nhận (Freight Forwarder)',
    titleEn: '6. Coordinate with Freight Forwarder',
    objectiveVi: 'Cung cấp đầy đủ bộ dữ liệu đặt chỗ (CRD, trọng lượng, CBM, mã HS, loại container) cho Forwarder.',
    objectiveEn: 'Send complete booking specs (CRD, weight, CBM, HS code, container type) to the Forwarder.',
    briefVi:
      'Đại lý Atlas Forwarding yêu cầu thông tin chính xác để giữ chỗ tàu chuyến cuối tuần đi Hamburg trước giờ cắt máng (Cut-off).',
    briefEn:
      'Atlas Forwarding needs full shipment specifications to lock vessel space on this week’s Hamburg sailing before cut-off.',
    worldFocusBuilding: 'freight_forwarder',
    targetSegmentIndex: 1,
    actionType: 'choice',
    choices: [
      {
        id: 'fwd_full',
        labelVi: 'Gửi đủ CRD, 18,450 kg, 27.6 CBM, HS 0901.11, 1×20\' GP + Yêu cầu VGM & Bảo hiểm',
        labelEn: 'Send CRD, 18,450 kg, 27.6 CBM, HS 0901.11, 1×20\' GP + VGM & Insurance Spec',
        detailVi: 'Forwarder xử lý ngay trong 2 giờ, không phát sinh hỏi lại.',
        detailEn: 'Forwarder locks carrier space within 2 hours with zero back-and-forth.',
        costDeltaUsd: 0,
        timeDeltaDays: 0,
        riskDelta: -8,
        qualityScoreDelta: 10,
        isOptimal: true,
        feedbackVi:
          'Chuyên nghiệp! Cung cấp đầy đủ 5 thông số cốt lõi ngay lần đầu giúp khóa chỗ tàu ngay lập tức.',
        feedbackEn:
          'Pro-grade coordination! Giving all 5 booking specs upfront prevents carrier delays.',
      },
      {
        id: 'fwd_vague',
        labelVi: 'Nhắn ngắn gọn: "Đặt 1 container đi Hamburg giúp anh trong tuần này"',
        labelEn: 'Send short note: "Book 1 container to Hamburg this week please"',
        detailVi: 'Thiếu trọng lượng, CBM và ngày sẵn sàng hàng khiến Forwarder phải chờ xác minh thêm 1 ngày.',
        detailEn: 'Missing weight, CBM, and readiness date delays booking confirmation by 1 day.',
        costDeltaUsd: 150,
        timeDeltaDays: 1,
        riskDelta: 10,
        qualityScoreDelta: -8,
        feedbackVi:
          'Thiếu dữ liệu vận hành! Không có trọng lượng và CRD, hãng tàu từ chối cấp lệnh cấp vỏ container rỗng.',
        feedbackEn:
          'Missing critical parameters! Carriers cannot release an empty container without weight and readiness date.',
      },
    ],
  },
  {
    stepNumber: 7,
    id: 'step_7_booking',
    titleVi: '7. Xác nhận Booking Tàu biển (Arrange Shipment Booking)',
    titleEn: '7. Arrange Shipment Booking',
    objectiveVi: 'Kiểm tra Booking Confirmation: ETD, CY Cut-off, SI Cut-off và cảng chuyển tải.',
    objectiveEn: 'Verify Booking Confirmation: ETD, CY Cut-off, SI Cut-off, and transit routing.',
    briefVi:
      'Hãng tàu OceanLink phát hành Booking #BKG-VN-90214: Tàu M/V Northern Horizon, ETD sau 3 ngày, hạn hạ bãi CY Cut-off trước 17:00 thứ Sáu, hạn gửi SI (Shipping Instructions) trước 12:00 thứ Năm.',
    briefEn:
      'OceanLink issued Booking #BKG-VN-90214 on M/V Northern Horizon: ETD in 3 days, CY Cut-off Friday 17:00, SI Cut-off Thursday 12:00.',
    worldFocusBuilding: 'freight_forwarder',
    targetSegmentIndex: 1,
    actionType: 'review',
    confirmLabelVi: 'Khóa Booking #BKG-VN-90214 & Đặt lịch cắt seal',
    confirmLabelEn: 'Lock Booking #BKG-VN-90214 & Schedule Empty Pickup',
  },
  {
    stepNumber: 8,
    id: 'step_8_docs',
    titleVi: '8. Chuẩn bị Bộ Chứng từ Xuất khẩu (Export Documents)',
    titleEn: '8. Prepare Export Documents',
    objectiveVi: 'Hoàn thiện Commercial Invoice, Packing List, Kiểm dịch thực vật (Phytosanitary) và C/O Form EVFTA.',
    objectiveEn: 'Prepare Commercial Invoice, Packing List, Phytosanitary Cert., and EUR.1 / REX C/O.',
    briefVi:
      'Để lô cà phê được hưởng ưu đãi thuế nhập khẩu 0% vào Đức theo hiệp định EVFTA và thông quan thuận lợi, bạn cần chuẩn bị bộ chứng từ nào?',
    briefEn:
      'To secure 0% preferential EU import duty under EVFTA and pass plant quarantine cleanly, which export document set do you issue?',
    worldFocusBuilding: 'warehouse',
    targetSegmentIndex: 2,
    actionType: 'choice',
    choices: [
      {
        id: 'doc_full',
        labelVi: 'Invoice + Packing List + Phytosanitary Cert. + Tự chứng nhận xuất xứ REX (EVFTA) + VGM',
        labelEn: 'Invoice + Packing List + Phytosanitary Cert. + EVFTA REX Origin Statement + VGM',
        detailVi: 'Đầy đủ chứng từ thương mại, kiểm dịch nông sản, ưu đãi thuế 0% và an toàn trọng lượng SOLAS.',
        detailEn: 'Complete commercial, plant-health, 0% EU duty origin, and SOLAS weight compliance.',
        costDeltaUsd: 180,
        timeDeltaDays: 0,
        riskDelta: -10,
        qualityScoreDelta: 10,
        isOptimal: true,
        feedbackVi:
          'Hoàn hảo! Chứng thư Kiểm dịch Thực vật (Phytosanitary) bắt buộc cho cà phê nhân và mã REX EVFTA giúp khách Đức miễn thuế nhập khẩu.',
        feedbackEn:
          'Excellent! Phytosanitary clearance is mandatory for green coffee and EVFTA REX unlocks 0% EU import tariff.',
      },
      {
        id: 'doc_basic',
        labelVi: 'Chỉ làm Commercial Invoice & Packing List cơ bản để tiết kiệm phí',
        labelEn: 'Issue only basic Commercial Invoice & Packing List to save fees',
        detailVi: 'Thiếu Kiểm dịch thực vật và chứng nhận xuất xứ REX sẽ bị Hải quan giữ hàng và mất ưu đãi thuế.',
        detailEn: 'Missing Phytosanitary & origin proof triggers customs hold and higher EU duties.',
        costDeltaUsd: 950,
        timeDeltaDays: 3,
        riskDelta: 22,
        qualityScoreDelta: -12,
        feedbackVi:
          'Rất nguy hiểm! Thiếu Phytosanitary Certificate khiến lô nông sản không thể thông quan xuất/nhập khẩu.',
        feedbackEn:
          'Critical omission! Agricultural exports without Phytosanitary certification face mandatory quarantine hold.',
      },
    ],
  },
  {
    stepNumber: 9,
    id: 'step_9_inland',
    titleVi: '9. Điều phối Vận tải Nội địa (Inland Transportation)',
    titleEn: '9. Arrange Inland Transportation',
    objectiveVi: 'Đóng hàng vào container tại Kho, niêm phong kẹp chì (Seal) và điều xe đầu kéo từ Bãi xe.',
    objectiveEn: 'Stuff cargo at Warehouse, apply container seal, and dispatch drayage truck.',
    briefVi:
      '10 pallet cà phê đã được xe nâng xếp gọn vào container 20\' GP kèm túi hút ẩm và niêm phong Seal #OL-44918. Xe đầu kéo tại Bãi Xe tải sẵn sàng kéo container ra Cảng.',
    briefEn:
      'All 10 coffee pallets are stuffed into the 20\' GP with desiccant bags and locked with Seal #OL-44918. Truck Terminal tractor is ready to haul.',
    worldFocusBuilding: 'truck_terminal',
    targetSegmentIndex: 2,
    actionType: 'review',
    confirmLabelVi: 'Xuất lệnh Điều xe Đầu kéo (Truck Dispatch)',
    confirmLabelEn: 'Dispatch Drayage Tractor Unit',
  },
  {
    stepNumber: 10,
    id: 'step_10_customs',
    titleVi: '10. Hoàn tất Thông quan Xuất khẩu (Export Clearance)',
    titleEn: '10. Complete Export Clearance',
    objectiveVi: 'Truyền tờ khai Hải quan VNACCS, đối chiếu mã HS 0901.11 và lấy thông quan Luồng Xanh.',
    objectiveEn: 'Submit Export Declaration (HS 0901.11) and secure Customs release for CY gate-in.',
    briefVi:
      'Xe container đã đến Trạm Hải quan. Cần đối chiếu trọng lượng thực tế từ phiếu cân (VGM) khớp với Tờ khai và Packing List trước khi mở cổng bãi CY.',
    briefEn:
      'The laden container arrived at Customs Gate. Match verified weighbridge VGM against the Declaration and Packing List before CY gate-in.',
    worldFocusBuilding: 'customs',
    targetSegmentIndex: 2,
    actionType: 'review',
    confirmLabelVi: 'Thông quan Xuất khẩu & Nộp VGM',
    confirmLabelEn: 'Clear Export Customs & Submit VGM',
  },
  {
    stepNumber: 11,
    id: 'step_11_port',
    titleVi: '11. Hạ bãi Container & Chuyển ra Cảng biển (Move to Port)',
    titleEn: '11. Move Cargo to Port CY & Berth',
    objectiveVi: 'Hạ container tại Bãi CY, lấy Phiếu EIR và điều xe nội bộ ra cầu tàu Seaport.',
    objectiveEn: 'Gate-in at Container Yard (EIR) and stage container beneath STS gantry crane.',
    briefVi:
      'Container đã hạ bãi Container Yard đúng hạn trước giờ Cut-off. Xe đầu kéo cảng chuẩn bị đưa container vào chân cẩu bờ STS tại Cảng biển.',
    briefEn:
      'Container gated into CY ahead of cut-off with Equipment Interchange Receipt (EIR). Terminal tractor is staging it under the STS crane.',
    worldFocusBuilding: 'container_yard',
    targetSegmentIndex: 3,
    actionType: 'review',
    confirmLabelVi: 'Hoàn tất Hạ bãi CY & Chuyển ra Cầu tàu',
    confirmLabelEn: 'Complete CY Gate-In & Move to Berth',
  },
  {
    stepNumber: 12,
    id: 'step_12_vessel',
    titleVi: '12. Xếp Container lên Tàu viễn dương (Load onto Vessel)',
    titleEn: '12. Load Cargo onto Vessel',
    objectiveVi: 'Cẩu giàn STS xếp container lên tàu M/V Northern Horizon và phát hành Vận đơn (Bill of Lading).',
    objectiveEn: 'Load container aboard M/V Northern Horizon and issue Clean On-Board Bill of Lading.',
    briefVi:
      'Cẩu giàn STS đã cẩu container qua lan can tàu và cố định vào khoang tàu. Đây chính là thời điểm chuyển giao rủi ro theo FOB/CIF Incoterms 2020!',
    briefEn:
      'The STS gantry crane has stowed the container aboard M/V Northern Horizon. Risk legally transfers to the Buyer upon loading on board under FOB/CIF!',
    worldFocusBuilding: 'seaport',
    targetSegmentIndex: 4,
    actionType: 'review',
    confirmLabelVi: 'Xác nhận Đã xếp tàu & Phát hành Clean B/L',
    confirmLabelEn: 'Confirm Shipped On-Board & Issue Clean B/L',
  },
  {
    stepNumber: 13,
    id: 'step_13_track',
    titleVi: '13. Theo dõi Hải trình Lô hàng (Track Shipment)',
    titleEn: '13. Track Live Shipment',
    objectiveVi: 'Giám sát tàu container di chuyển trên tuyến biển trên Bản đồ 3D và gửi bộ chứng từ L/C.',
    objectiveEn: 'Monitor vessel ocean transit in the 3D World and submit L/C documents via Trade Bank.',
    briefVi:
      'Tàu đã rời cảng hướng về Hamburg. Bộ chứng từ gốc (Full set B/L, Invoice, Packing List, Insurance Cert, REX) đang được xuất trình qua Ngân hàng để thanh toán L/C.',
    briefEn:
      'The vessel departed toward Hamburg. Full original document set is presented through the Trade Bank for Sight L/C settlement.',
    worldFocusBuilding: 'bank',
    targetSegmentIndex: 5,
    actionType: 'track',
    confirmLabelVi: 'Xác nhận Hải trình ổn định & Thanh toán L/C',
    confirmLabelEn: 'Verify Ocean Tracking & L/C Presentation',
  },
  {
    stepNumber: 14,
    id: 'step_14_event',
    titleVi: '14. Xử lý Sự cố Bất ngờ trên Tuyến biển (Unexpected Event)',
    titleEn: '14. Respond to Unexpected Event',
    objectiveVi: 'Ứng phó cảnh báo tắc nghẽn cảng chuyển tải Singapore & nguy cơ trễ hạn hợp đồng.',
    objectiveEn: 'Respond to a transshipment hub congestion alert threatening Hamburg ETA.',
    briefVi:
      'CẢNH BÁO SỰ CỐ: Cảng chuyển tải Singapore bị ùn tắc nghiêm trọng do thời tiết xấu, tàu nối chuyến có nguy cơ trễ 6 ngày (vượt mốc 28 ngày của khách Đức) và phát sinh lưu bãi chuyển tải. Bạn xử lý thế nào?',
    briefEn:
      'ALERT: Severe congestion at the Singapore transshipment hub threatens a 6-day feeder delay (breaching the 28-day window) plus extra yard storage. How do you respond?',
    worldFocusBuilding: 'seaport',
    targetSegmentIndex: 5,
    actionType: 'choice',
    choices: [
      {
        id: 'evt_proactive',
        labelVi: 'Chủ động làm việc với Forwarder chuyển sang tàu nối chuyến ưu tiên & thông báo minh bạch cho Buyer',
        labelEn: 'Coordinate priority feeder slot with Forwarder & notify Buyer proactively with AIS proof',
        detailVi: 'Chi phí phụ trội $420 nhưng rút ngắn chậm trễ còn 1 ngày và giữ trọn uy tín L/C.',
        detailEn: 'Adds $420 priority re-routing fee, cuts delay to 1 day, and preserves buyer trust.',
        costDeltaUsd: 420,
        timeDeltaDays: 1,
        riskDelta: -10,
        qualityScoreDelta: 15,
        isOptimal: true,
        feedbackVi:
          'Xử lý sự cố xuất sắc! Giao tiếp chủ động kèm chứng từ AIS và điều phối tàu nối chuyến ưu tiên giúp lô hàng cập cảng Hamburg kịp tiến độ.',
        feedbackEn:
          'Outstanding crisis management! Priority feeder allocation and proactive buyer transparency kept the delivery within SLA.',
      },
      {
        id: 'evt_ignore',
        labelVi: 'Im lặng chờ lịch tàu tự phục hồi để không tốn $420 phí điều chỉnh',
        labelEn: 'Wait passively without notifying Buyer to avoid the $420 surcharge',
        detailVi: 'Container bị kẹt 7 ngày ở cảng trung chuyển, phát sinh phí phạt giao trễ $1,800 và mất điểm uy tín.',
        detailEn: 'Container stalls 7 days at hub, incurring $1,800 SLA penalty and strained buyer trust.',
        costDeltaUsd: 1800,
        timeDeltaDays: 7,
        riskDelta: 20,
        qualityScoreDelta: -15,
        feedbackVi:
          'Bị động và tốn kém hơn! Im lặng khiến nhà rang xay Đức thiếu nguyên liệu sản xuất và áp phạt chậm giao hàng.',
        feedbackEn:
          'Costly passivity! Uncommunicated 7-day delay disrupted the buyer’s roasting schedule and triggered SLA penalties.',
      },
    ],
  },
  {
    stepNumber: 15,
    id: 'step_15_complete',
    titleVi: '15. Cập cảng Hamburg & Hoàn tất Nhiệm vụ (Complete Mission)',
    titleEn: '15. Hamburg Arrival & Complete Mission',
    objectiveVi: 'Xác nhận tàu cập cảng đích, người mua nhận hàng nguyên vẹn và tổng kết bảng điểm.',
    objectiveEn: 'Confirm destination arrival, clean cargo handover, and review final mission scorecard.',
    briefVi:
      'Lô hàng cà phê Việt Nam đã cập cảng Hamburg an toàn, độ ẩm chuẩn, không hư hại. Nhấn hoàn tất để tổng kết hiệu quả Chi phí, Thời gian, Rủi ro và Chất lượng điều phối!',
    briefEn:
      'Your Vietnamese coffee shipment has arrived safely in Hamburg with intact seal and dry beans. Complete the mission to calculate your final score!',
    worldFocusBuilding: 'importer',
    targetSegmentIndex: 8,
    actionType: 'complete',
    confirmLabelVi: 'Hoàn tất Chiến dịch 01 & Nhận XP',
    confirmLabelEn: 'Complete Mission 01 & Claim XP',
  },
];
