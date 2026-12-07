import { create } from 'zustand';
import {
  AppLanguage,
  AppNotification,
  BuildingId,
  CameraPresetId,
  CameraTelemetry,
  ChatMessage,
  CoffeeMissionChoice,
  ContainerType,
  DailyTask,
  DistrictSide,
  IncidentOption,
  IncidentScenario,
  IncotermCode,
  LearningHistoryEntry,
  NavSection,
  PlayerPerformanceMetrics,
  PlayerRoleId,
  Shipment,
  ShipmentDeadline,
  SimulationEvent,
  SkillCategory,
  StakeholderContactId,
  ThemeMode,
  TransportMode,
  VisualizationLayer,
  WorkplaceContextualAction,
  WorkplaceResponseOption,
} from '../types/logistics';
import { BUILDING_MAP, buildRouteSegments } from '../data/worldBuildings';
import { TRADE_MISSIONS } from '../data/gameplayData';
import { COFFEE_MISSION_STEPS } from '../data/coffeeMissionData';
import {
  CONTACT_INITIAL_NODES,
  CONVERSATION_NODES,
  INITIAL_CONVERSATIONS,
  INITIAL_DAILY_TASKS,
  INITIAL_DEADLINES,
  PLAYER_ROLES,
  STAKEHOLDER_PERSONAS,
} from '../data/workplaceCommsData';

export const USER_LEVELS = [
  { level: 1, title: 'Logistics Explorer', minXp: 0 },
  { level: 2, title: 'Warehouse Trainee', minXp: 250 },
  { level: 3, title: 'Transport Planner', minXp: 600 },
  { level: 4, title: 'Export Coordinator', minXp: 1050 },
  { level: 5, title: 'Import Specialist', minXp: 1600 },
  { level: 6, title: 'Freight Forwarder', minXp: 2250 },
  { level: 7, title: 'Supply Chain Planner', minXp: 3000 },
  { level: 8, title: 'Logistics Manager', minXp: 4000 },
];

export function getLevelForXp(xp: number) {
  let current = USER_LEVELS[0];
  for (const lvl of USER_LEVELS) {
    if (xp >= lvl.minXp) current = lvl;
  }
  const next = USER_LEVELS.find((l) => l.level === current.level + 1) ?? null;
  return { current, next };
}

function readStoredTheme(): ThemeMode {
  try {
    const val = localStorage.getItem('logi_world_theme');
    if (val === 'light' || val === 'dark' || val === 'system') return val;
  } catch {
    // ignore storage restrictions
  }
  return 'system';
}

function readStoredLanguage(): AppLanguage {
  try {
    const val = localStorage.getItem('logi_world_lang');
    if (val === 'vi' || val === 'en') return val;
  } catch {
    // ignore storage restrictions
  }
  return 'vi';
}

function readStoredCameraHintDismissed(): boolean {
  try {
    return localStorage.getItem('logi_world_cam_hint_seen') === '1';
  } catch {
    return false;
  }
}

function routeNodesForMode(mode: TransportMode): BuildingId[] {
  if (mode === 'air') {
    return ['factory', 'packaging', 'warehouse', 'customs', 'airport', 'customs', 'importer'];
  }
  if (mode === 'rail') {
    return ['factory', 'warehouse', 'rail_terminal', 'customs', 'seaport', 'customs', 'importer'];
  }
  if (mode === 'road') {
    return ['factory', 'warehouse', 'truck_terminal', 'distribution', 'importer'];
  }
  return ['factory', 'warehouse', 'container_yard', 'customs', 'seaport', 'customs', 'importer'];
}

function createInitialShipments(): Shipment[] {
  return TRADE_MISSIONS.map((m, idx) => {
    const nodes = m.presetShipment.routeNodes;
    return {
      ...m.presetShipment,
      status: idx === 0 ? 'Preparing' : 'Created',
      currentLocation: nodes[0] ?? m.presetShipment.origin,
      nextDestination: nodes[1] ?? null,
      currentSegmentIndex: 0,
      segmentProgress: idx === 0 ? 0.12 : 0,
      overallProgress: idx === 0 ? 0.02 : 0,
    };
  });
}

export interface CoffeeMissionState {
  phase: 'briefing' | 'active' | 'completed';
  currentStepIndex: number;
  completedStepIndices: number[];
  choices: Record<string, string>;
  scoreCostUsd: number;
  scoreTimeDays: number;
  scoreRisk: number;
  decisionQuality: number;
  lastFeedbackVi: string | null;
  lastFeedbackEn: string | null;
  stepAnswered: boolean;
}

const INITIAL_COFFEE_MISSION: CoffeeMissionState = {
  phase: 'briefing',
  currentStepIndex: 0,
  completedStepIndices: [],
  choices: {},
  scoreCostUsd: 2950,
  scoreTimeDays: 23,
  scoreRisk: 25,
  decisionQuality: 60,
  lastFeedbackVi: null,
  lastFeedbackEn: null,
  stepAnswered: false,
};

const INITIAL_RELATIONSHIPS: Record<string, number> = {
  'Freight Forwarder': 75,
  'Shipping Line': 72,
  Buyer: 74,
  Seller: 78,
  Supplier: 77,
  'Customs Broker': 75,
  'Customs Officer': 70,
  'Warehouse Operator': 76,
  'Trucking Company': 73,
  Bank: 72,
  'Insurance Provider': 74,
  Supervisor: 80,
};

export interface DiscoveredIntelItem {
  id: string;
  text: string;
  textVi: string;
  source: string;
}

const INITIAL_PLAYER_METRICS: PlayerPerformanceMetrics = {
  taskCompletion: 40,
  docAccuracy: 78,
  onTimeRate: 84,
  costAwareness: 74,
  riskManagement: 76,
  communication: 80,
};

const INITIAL_DISCOVERED_INTEL: DiscoveredIntelItem[] = [
  {
    id: 'intel_init_po',
    text: 'PO #PO-DE-2026-8842: 18,000 kg net / 18,450 kg gross Green Coffee, CIF Hamburg ($54,000), Sight L/C.',
    textVi: 'PO #PO-DE-2026-8842: 18,000 kg tịnh / 18,450 kg cả bì Cà phê nhân, CIF Hamburg ($54,000), thanh toán L/C.',
    source: 'Supervisor',
  },
];

function cloneInitialConversations(): Record<StakeholderContactId, ChatMessage[]> {
  const result = {} as Record<StakeholderContactId, ChatMessage[]>;
  (Object.keys(INITIAL_CONVERSATIONS) as StakeholderContactId[]).forEach((key) => {
    result[key] = INITIAL_CONVERSATIONS[key].map((m) => ({ ...m }));
  });
  return result;
}

function clampScore(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

function applyMetricDeltas(
  current: PlayerPerformanceMetrics,
  deltas?: Partial<PlayerPerformanceMetrics>
): PlayerPerformanceMetrics {
  if (!deltas) return current;
  return {
    taskCompletion: clampScore(current.taskCompletion + (deltas.taskCompletion ?? 0)),
    docAccuracy: clampScore(current.docAccuracy + (deltas.docAccuracy ?? 0)),
    onTimeRate: clampScore(current.onTimeRate + (deltas.onTimeRate ?? 0)),
    costAwareness: clampScore(current.costAwareness + (deltas.costAwareness ?? 0)),
    riskManagement: clampScore(current.riskManagement + (deltas.riskManagement ?? 0)),
    communication: clampScore(current.communication + (deltas.communication ?? 0)),
  };
}

const MILESTONE_STATUSES = new Set<Shipment['status']>([
  'At Port',
  'Customs Clearance',
  'Departed',
  'Arrived',
  'Delivered',
]);

function buildMilestoneSystemMessage(
  shipmentId: string,
  status: Shipment['status'],
  locationId: BuildingId,
  nextId: BuildingId | null
): ChatMessage {
  const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const locName = BUILDING_MAP[locationId]?.name ?? locationId;
  const nextName = nextId ? BUILDING_MAP[nextId]?.name ?? nextId : 'Destination';
  const copyByStatus: Partial<Record<Shipment['status'], { en: string; vi: string; urgency: 'normal' | 'alert' }>> = {
    'At Port': {
      en: `${shipmentId} gated into ${locName}. Next leg: ${nextName}. Verify VGM & CY documentation status.`,
      vi: `${shipmentId} đã hạ bãi tại ${locName}. Chặng tiếp theo: ${nextName}. Kiểm tra tình trạng phiếu cân VGM & hạ bãi CY.`,
      urgency: 'normal',
    },
    'Customs Clearance': {
      en: `${shipmentId} entered Export Customs Clearance at ${locName}. Ensure Commercial Invoice & Phytosanitary are verified.`,
      vi: `${shipmentId} đang làm thủ tục Thông quan tại ${locName}. Đảm bảo Invoice & Kiểm dịch Thực vật đã được xác thực.`,
      urgency: 'alert',
    },
    Departed: {
      en: `Vessel departed with ${shipmentId}. Track ocean leg to ${nextName} and prepare L/C presentation documents.`,
      vi: `Tàu đã khởi hành cùng lô ${shipmentId}. Theo dõi hải trình tới ${nextName} và chuẩn bị xuất trình bộ chứng từ L/C.`,
      urgency: 'alert',
    },
    Arrived: {
      en: `${shipmentId} arrived at Destination Port (${locName}). Coordinate Arrival Notice & import clearance with Buyer.`,
      vi: `${shipmentId} đã cập Cảng Đích (${locName}). Phối hợp Thông báo hàng đến & thông quan nhập khẩu với Người mua.`,
      urgency: 'alert',
    },
    Delivered: {
      en: `${shipmentId} delivered cleanly at ${locName}. Confirm Proof of Delivery (POD) and archive mission files.`,
      vi: `${shipmentId} đã giao hoàn tất tại ${locName}. Xác nhận biên bản giao hàng (POD) và lưu trữ hồ sơ.`,
      urgency: 'normal',
    },
  };
  const copy = copyByStatus[status] ?? {
    en: `${shipmentId} status updated to ${status} at ${locName}.`,
    vi: `${shipmentId} chuyển trạng thái sang ${status} tại ${locName}.`,
    urgency: 'normal' as const,
  };
  return {
    id: `msg-sys-${shipmentId}-${status}-${Date.now()}`,
    contactId: 'system',
    sender: 'system',
    senderName: 'LOGI WORLD TMS',
    senderRole: 'Operations Feed',
    timestamp: nowStr,
    shipmentId,
    urgency: copy.urgency,
    text: copy.en,
    textVi: copy.vi,
    read: false,
  };
}

interface CreateCustomShipmentInput {
  title: string;
  cargo: string;
  quantity: string;
  weightKg: number;
  volumeCbm: number;
  containerType: ContainerType;
  incoterm: IncotermCode;
  transportMode: TransportMode;
  direction?: DistrictSide;
  origin: BuildingId;
  destination: BuildingId;
}

interface LogiStoreState {
  // Appearance & Localization
  themeMode: ThemeMode;
  language: AppLanguage;
  setThemeMode: (mode: ThemeMode) => void;
  setLanguage: (lang: AppLanguage) => void;

  activeNav: NavSection;
  setActiveNav: (nav: NavSection) => void;

  // World interaction & camera
  selectedBuildingId: BuildingId | null;
  selectedDistrict: DistrictSide;
  hoveredBuildingId: BuildingId | null;
  hoveredDistrict: DistrictSide | null;
  cameraFocusNonce: number;
  cameraFocusClose: boolean;
  cameraZoomNonce: number;
  cameraZoomDelta: number;
  cameraResetNonce: number;
  cameraPresetNonce: number;
  cameraFocusWorldNonce: number;
  activeCameraPreset: CameraPresetId | null;
  followActiveCargo: boolean;
  cameraTelemetry: CameraTelemetry;
  cameraHintDismissed: boolean;
  worldSearchQuery: string;

  selectBuilding: (
    id: BuildingId | null,
    focusCamera?: boolean,
    closeUp?: boolean,
    district?: DistrictSide
  ) => void;
  focusCameraOnBuilding: (id: BuildingId, district?: DistrictSide) => void;
  setHoveredBuilding: (id: BuildingId | null, district?: DistrictSide | null) => void;
  triggerZoom: (delta: number) => void;
  resetCamera: () => void;
  focusCameraOnWorld: () => void;
  applyCameraPreset: (preset: CameraPresetId) => void;
  setActiveCameraPreset: (preset: CameraPresetId | null) => void;
  setFollowActiveCargo: (follow: boolean) => void;
  setCameraTelemetry: (telemetry: CameraTelemetry) => void;
  dismissCameraHint: () => void;
  setWorldSearchQuery: (q: string) => void;

  // World layers & Green Logistics simulation mode
  activeLayers: Record<VisualizationLayer, boolean>;
  toggleLayer: (layer: VisualizationLayer) => void;
  greenMode: boolean;
  toggleGreenMode: () => void;

  // Event-driven simulation
  shipments: Shipment[];
  activeShipmentId: string;
  shipmentInspectorOpen: boolean;
  setShipmentInspectorOpen: (open: boolean) => void;
  isPlaying: boolean;
  simSpeed: 1 | 2;
  events: SimulationEvent[];
  notifications: AppNotification[];

  setIsPlaying: (playing: boolean) => void;
  togglePlay: () => void;
  setSimSpeed: (speed: 1 | 2) => void;
  resetSimulation: () => void;
  stepSimulationForward: () => void;
  jumpToSegment: (segmentIndex: number) => void;
  tickSimulation: (deltaSec: number) => void;
  selectShipment: (id: string) => void;
  launchMission: (missionId: string) => void;
  createCustomShipment: (input: CreateCustomShipmentInput) => void;
  updateActiveShipmentIncoterm: (incoterm: IncotermCode) => void;
  markNotificationsRead: () => void;

  // Coffee Export Mission 01 (15 steps)
  coffeeMission: CoffeeMissionState;
  startCoffeeMission: () => void;
  completeCoffeeActionStep: () => void;
  submitCoffeeChoice: (stepId: string, choice: CoffeeMissionChoice) => void;
  advanceCoffeeStep: () => void;
  resetCoffeeMission: () => void;

  // Stakeholder Relationships & Incident World Mutations
  stakeholderRelationships: Record<string, number>;
  adjustStakeholderRelationship: (role: string, delta: number) => void;
  applyIncidentDecision: (incident: IncidentScenario, option: IncidentOption) => void;

  // Phase 1 & 2: Workplace Roleplay & Communication Center
  playerRoleId: PlayerRoleId;
  playerMetrics: PlayerPerformanceMetrics;
  activeContactId: StakeholderContactId;
  conversations: Record<StakeholderContactId, ChatMessage[]>;
  activeNodeByContact: Record<StakeholderContactId, string | null>;
  dailyTasks: DailyTask[];
  deadlines: ShipmentDeadline[];
  verifiedDocuments: string[];
  discoveredIntel: DiscoveredIntelItem[];
  notifiedMilestones: string[];
  setPlayerRole: (roleId: PlayerRoleId) => void;
  selectContact: (contactId: StakeholderContactId) => void;
  verifyDocument: (docId: string, docTitle: string) => void;
  sendOptionReply: (contactId: StakeholderContactId, option: WorkplaceResponseOption) => void;
  sendFreeTextReply: (contactId: StakeholderContactId, text: string) => void;
  executeWorkplaceAction: (
    contactId: StakeholderContactId,
    action: WorkplaceContextualAction
  ) => void;
  resetWorkplaceComms: () => void;

  // Flow Lab (Incoterms)
  labIncoterm: IncotermCode;
  compareIncoterm: IncotermCode;
  setLabIncoterm: (code: IncotermCode) => void;
  setCompareIncoterm: (code: IncotermCode) => void;

  // Deep links into Academy / Incidents
  academyTab: 'knowledge' | 'workflows' | 'documents';
  selectedKnowledgeId: string;
  selectedIncidentId: string;
  openKnowledgeTopic: (topicId: string) => void;
  openIncidentScenario: (incidentId: string) => void;
  setAcademyTab: (tab: 'knowledge' | 'workflows' | 'documents') => void;

  // Progression & Gamification
  xp: number;
  skills: Record<SkillCategory, number>;
  completedIds: string[];
  achievements: string[];
  history: LearningHistoryEntry[];
  awardLearningProgress: (
    completionKey: string,
    xpAmount: number,
    skill: SkillCategory,
    actionDescription: string,
    achievementTitle?: string
  ) => boolean;
}

export const useLogiStore = create<LogiStoreState>((set, get) => ({
  themeMode: readStoredTheme(),
  language: readStoredLanguage(),

  setThemeMode: (mode) => {
    try {
      localStorage.setItem('logi_world_theme', mode);
    } catch {
      // ignore
    }
    set({ themeMode: mode });
  },

  setLanguage: (lang) => {
    try {
      localStorage.setItem('logi_world_lang', lang);
    } catch {
      // ignore
    }
    set({ language: lang });
  },

  activeNav: 'world',
  setActiveNav: (nav) =>
    set((state) => {
      if (nav === 'roleplay') {
        const currentContact = state.activeContactId;
        return {
          activeNav: nav,
          conversations: {
            ...state.conversations,
            [currentContact]: state.conversations[currentContact].map((m) => ({
              ...m,
              read: true,
            })),
          },
        };
      }
      return { activeNav: nav };
    }),

  selectedBuildingId: null,
  selectedDistrict: 'export',
  hoveredBuildingId: null,
  hoveredDistrict: null,
  cameraFocusNonce: 0,
  cameraFocusClose: false,
  cameraZoomNonce: 0,
  cameraZoomDelta: 0,
  cameraResetNonce: 0,
  cameraPresetNonce: 0,
  cameraFocusWorldNonce: 0,
  activeCameraPreset: 'overview',
  followActiveCargo: false,
  cameraTelemetry: {
    azimuthDeg: 99,
    elevationDeg: 40,
    distance: 116,
    isInteracting: false,
    mode: null,
  },
  cameraHintDismissed: readStoredCameraHintDismissed(),
  worldSearchQuery: '',

  selectBuilding: (id, focusCamera = true, closeUp = false, district = 'export') =>
    set((state) => ({
      selectedBuildingId: id,
      selectedDistrict: id ? district : state.selectedDistrict,
      shipmentInspectorOpen: id ? false : state.shipmentInspectorOpen,
      followActiveCargo: focusCamera && id ? false : state.followActiveCargo,
      activeCameraPreset: focusCamera && id ? null : state.activeCameraPreset,
      cameraFocusClose: closeUp,
      cameraFocusNonce: focusCamera && id ? state.cameraFocusNonce + 1 : state.cameraFocusNonce,
    })),

  focusCameraOnBuilding: (id, district) =>
    set((state) => ({
      selectedBuildingId: id,
      selectedDistrict: district ?? state.selectedDistrict,
      shipmentInspectorOpen: false,
      followActiveCargo: false,
      activeCameraPreset: null,
      cameraFocusClose: true,
      cameraFocusNonce: state.cameraFocusNonce + 1,
    })),

  setHoveredBuilding: (id, district = null) =>
    set({ hoveredBuildingId: id, hoveredDistrict: id ? district : null }),

  triggerZoom: (delta) =>
    set((state) => ({
      cameraZoomDelta: delta,
      cameraZoomNonce: state.cameraZoomNonce + 1,
    })),

  resetCamera: () =>
    set((state) => ({
      selectedBuildingId: null,
      followActiveCargo: false,
      activeCameraPreset: 'overview',
      cameraResetNonce: state.cameraResetNonce + 1,
    })),

  focusCameraOnWorld: () =>
    set((state) => ({
      followActiveCargo: false,
      activeCameraPreset: 'overview',
      cameraFocusWorldNonce: state.cameraFocusWorldNonce + 1,
    })),

  applyCameraPreset: (preset) =>
    set((state) => ({
      followActiveCargo: false,
      activeCameraPreset: preset,
      cameraPresetNonce: state.cameraPresetNonce + 1,
    })),

  setActiveCameraPreset: (preset) => set({ activeCameraPreset: preset }),

  setFollowActiveCargo: (follow) =>
    set((state) => ({
      followActiveCargo: follow,
      selectedBuildingId: follow ? null : state.selectedBuildingId,
      activeCameraPreset: follow ? null : state.activeCameraPreset,
    })),

  setCameraTelemetry: (telemetry) => set({ cameraTelemetry: telemetry }),

  dismissCameraHint: () => {
    try {
      localStorage.setItem('logi_world_cam_hint_seen', '1');
    } catch {
      // ignore
    }
    set({ cameraHintDismissed: true });
  },

  setWorldSearchQuery: (q) => set({ worldSearchQuery: q }),

  activeLayers: {
    cargoFlow: true,
    costAllocation: false,
    riskTransfer: false,
    documents: true,
    labels: false,
    emissions: false,
  },
  toggleLayer: (layer) =>
    set((state) => ({
      activeLayers: {
        ...state.activeLayers,
        [layer]: !state.activeLayers[layer],
      },
    })),
  greenMode: false,
  toggleGreenMode: () => set((state) => ({ greenMode: !state.greenMode })),

  shipments: createInitialShipments(),
  activeShipmentId: TRADE_MISSIONS[0].presetShipment.id,
  shipmentInspectorOpen: false,
  setShipmentInspectorOpen: (open) =>
    set((state) => ({
      shipmentInspectorOpen: open,
      selectedBuildingId: open ? null : state.selectedBuildingId,
    })),
  isPlaying: true,
  simSpeed: 1,
  events: [
    {
      id: 'evt-init-1',
      timestamp: '08:00',
      shipmentId: 'SHP-2026-104',
      type: 'CARGO_CREATED',
      locationId: 'factory',
      message: 'Lô hàng 18.45 tấn Cà phê nhân (SHP-2026-104) đã sẵn sàng tại Nhà máy để xuất đi Hamburg.',
    },
  ],
  notifications: [
    {
      id: 'notif-1',
      title: 'Lô hàng SHP-2026-104 đang chạy',
      detail: 'Tuyến Factory → Warehouse → Truck → CY → Seaport → Container Ship.',
      time: 'Vừa xong',
      read: false,
    },
    {
      id: 'notif-2',
      title: 'Chiến dịch 01 sẵn sàng',
      detail: 'Vào mục Nhiệm vụ để thực hành 15 bước xuất khẩu Cà phê Việt Nam sang Đức.',
      time: '5 phút trước',
      read: false,
    },
  ],

  setIsPlaying: (playing) => set({ isPlaying: playing }),
  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  setSimSpeed: (speed) => set({ simSpeed: speed }),

  resetSimulation: () =>
    set((state) => {
      const updated = state.shipments.map((s) =>
        s.id === state.activeShipmentId
          ? {
              ...s,
              status: 'Created' as const,
              currentLocation: s.routeNodes[0] ?? s.origin,
              nextDestination: s.routeNodes[1] ?? null,
              currentSegmentIndex: 0,
              segmentProgress: 0,
              overallProgress: 0,
              activeException: undefined,
            }
          : s
      );
      return {
        shipments: updated,
        isPlaying: true,
        events: [
          {
            id: `evt-rst-${Date.now()}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            shipmentId: state.activeShipmentId,
            type: 'CARGO_CREATED',
            locationId:
              updated.find((s) => s.id === state.activeShipmentId)?.routeNodes[0] ?? 'factory',
            message:
              state.language === 'vi'
                ? 'Đã đặt lại mô phỏng về điểm xuất phát. Hàng sẵn sàng xuất kho.'
                : 'Simulation reset to origin node. Cargo staged for dispatch.',
          },
          ...state.events.slice(0, 24),
        ],
      };
    }),

  stepSimulationForward: () => {
    const state = get();
    const active = state.shipments.find((s) => s.id === state.activeShipmentId);
    if (!active) return;
    const segments = buildRouteSegments(
      active.routeNodes,
      active.transportMode,
      active.direction ?? 'export'
    );
    if (segments.length === 0) return;

    let nextIdx = active.currentSegmentIndex + 1;
    let nextStatus = active.status;
    let nextOverall = 1;
    let evtType = segments[segments.length - 1].eventOnEnter;
    let locId = active.routeNodes[active.routeNodes.length - 1];
    let nextDest: BuildingId | null = null;
    let msg = `Delivery completed at ${BUILDING_MAP[locId].name}.`;

    if (nextIdx < segments.length) {
      const seg = segments[nextIdx];
      nextStatus = seg.statusOnEnter;
      evtType = seg.eventOnEnter;
      locId = seg.from;
      nextDest = seg.to;
      msg = `${seg.stageLabel}: ${BUILDING_MAP[seg.from].shortName} → ${BUILDING_MAP[seg.to].shortName}.`;
      nextOverall = nextIdx / segments.length;
    } else {
      nextIdx = segments.length - 1;
      nextStatus = 'Delivered';
      evtType = 'DELIVERY_COMPLETED';
      nextOverall = 1;
      locId = segments[nextIdx].to;
      nextDest = null;
    }

    const updated = state.shipments.map((s) =>
      s.id === active.id
        ? {
            ...s,
            status: nextStatus,
            currentLocation: locId,
            nextDestination: nextDest,
            currentSegmentIndex: nextIdx,
            segmentProgress: nextStatus === 'Delivered' ? 1 : 0.05,
            overallProgress: nextOverall,
            activeException: undefined,
          }
        : s
    );

    const milestoneKey = `${active.id}:${nextStatus}`;
    const shouldPushMilestone =
      MILESTONE_STATUSES.has(nextStatus) && !state.notifiedMilestones.includes(milestoneKey);
    const nextConversations = shouldPushMilestone
      ? {
          ...state.conversations,
          system: [
            ...state.conversations.system,
            {
              ...buildMilestoneSystemMessage(active.id, nextStatus, locId, nextDest),
              read: state.activeNav === 'roleplay' && state.activeContactId === 'system',
            },
          ],
        }
      : state.conversations;

    set({
      shipments: updated,
      conversations: nextConversations,
      notifiedMilestones: shouldPushMilestone
        ? [...state.notifiedMilestones, milestoneKey]
        : state.notifiedMilestones,
      events: [
        {
          id: `evt-step-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          shipmentId: active.id,
          type: evtType,
          locationId: locId,
          message: msg,
        },
        ...state.events.slice(0, 24),
      ],
    });
  },

  jumpToSegment: (segmentIndex) => {
    const state = get();
    const active = state.shipments.find((s) => s.id === state.activeShipmentId);
    if (!active) return;
    const segments = buildRouteSegments(
      active.routeNodes,
      active.transportMode,
      active.direction ?? 'export'
    );
    if (segments.length === 0) return;
    const clampedIdx = Math.max(0, Math.min(segmentIndex, segments.length - 1));
    const seg = segments[clampedIdx];
    const updated = state.shipments.map((s) =>
      s.id === active.id
        ? {
            ...s,
            status: seg.statusOnEnter,
            currentLocation: seg.from,
            nextDestination: seg.to,
            currentSegmentIndex: clampedIdx,
            segmentProgress: 0.05,
            overallProgress: clampedIdx / segments.length,
          }
        : s
    );
    set({
      shipments: updated,
      events: [
        {
          id: `evt-jmp-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          shipmentId: active.id,
          type: seg.eventOnEnter,
          locationId: seg.from,
          message: `${seg.stageLabel} (${BUILDING_MAP[seg.from].shortName} → ${BUILDING_MAP[seg.to].shortName}).`,
        },
        ...state.events.slice(0, 24),
      ],
    });
  },

  tickSimulation: (deltaSec) => {
    const state = get();
    if (!state.isPlaying) return;
    const active = state.shipments.find((s) => s.id === state.activeShipmentId);
    if (!active || active.status === 'Delivered' || active.status === 'Exception') return;

    const segments = buildRouteSegments(
      active.routeNodes,
      active.transportMode,
      active.direction ?? 'export'
    );
    if (segments.length === 0) return;

    const idx = Math.min(active.currentSegmentIndex, segments.length - 1);
    const seg = segments[idx];
    const progressDelta = (deltaSec * state.simSpeed) / seg.durationSec;
    let newSegProg = active.segmentProgress + progressDelta;
    let newIdx = idx;
    let newStatus = active.status === 'Created' ? seg.statusOnEnter : active.status;
    let newCurrentLoc: BuildingId = seg.from;
    let newNextDest: BuildingId | null = seg.to;
    let emittedEvent: SimulationEvent | null = null;

    if (newSegProg >= 1) {
      if (idx < segments.length - 1) {
        newIdx = idx + 1;
        newSegProg = 0;
        const nextSeg = segments[newIdx];
        newStatus = nextSeg.statusOnEnter;
        newCurrentLoc = nextSeg.from;
        newNextDest = nextSeg.to;
        emittedEvent = {
          id: `evt-${Date.now()}-${newIdx}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          shipmentId: active.id,
          type: nextSeg.eventOnEnter,
          locationId: nextSeg.from,
          message: `${state.language === 'vi' && nextSeg.stageLabelVi ? nextSeg.stageLabelVi : nextSeg.stageLabel} (${BUILDING_MAP[nextSeg.from].shortName} → ${BUILDING_MAP[nextSeg.to].shortName})`,
        };
      } else {
        newSegProg = 1;
        newStatus = 'Delivered';
        newCurrentLoc = seg.to;
        newNextDest = null;
        emittedEvent = {
          id: `evt-${Date.now()}-done`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          shipmentId: active.id,
          type: 'DELIVERY_COMPLETED',
          locationId: seg.to,
          message: `Shipment ${active.id} delivered at ${BUILDING_MAP[seg.to].name}.`,
        };
      }
    } else if (seg.mode === 'sea' && !seg.isStationaryDock) {
      const seaStageStatus: Shipment['status'] =
        newSegProg < 0.2
          ? 'Departed'
          : newSegProg < 0.76
          ? 'In Transit'
          : newSegProg < 0.95
          ? 'Approaching Destination'
          : 'Arrived';
      if (seaStageStatus !== active.status) {
        newStatus = seaStageStatus;
        if (seaStageStatus === 'Arrived') {
          emittedEvent = {
            id: `evt-${Date.now()}-sea-arr`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            shipmentId: active.id,
            type: 'VESSEL_ARRIVED',
            locationId: 'seaport',
            message:
              state.language === 'vi'
                ? `Tàu container đã tiếp cận & cập cầu cảng đích (${active.id}).`
                : `Container vessel docked at Destination Port (${active.id}).`,
          };
        }
      }
    }

    const overall =
      newStatus === 'Delivered' ? 1 : (newIdx + newSegProg) / segments.length;

    const updated = state.shipments.map((s) =>
      s.id === active.id
        ? {
            ...s,
            status: newStatus,
            currentLocation: newCurrentLoc,
            nextDestination: newNextDest,
            currentSegmentIndex: newIdx,
            segmentProgress: newSegProg,
            overallProgress: overall,
          }
        : s
    );

    const milestoneKey = `${active.id}:${newStatus}`;
    const shouldPushMilestone =
      MILESTONE_STATUSES.has(newStatus) && !state.notifiedMilestones.includes(milestoneKey);
    const nextConversations = shouldPushMilestone
      ? {
          ...state.conversations,
          system: [
            ...state.conversations.system,
            {
              ...buildMilestoneSystemMessage(active.id, newStatus, newCurrentLoc, newNextDest),
              read: state.activeNav === 'roleplay' && state.activeContactId === 'system',
            },
          ],
        }
      : state.conversations;

    if (emittedEvent || shouldPushMilestone) {
      set({
        shipments: updated,
        conversations: nextConversations,
        notifiedMilestones: shouldPushMilestone
          ? [...state.notifiedMilestones, milestoneKey]
          : state.notifiedMilestones,
        events: emittedEvent
          ? [emittedEvent, ...state.events.slice(0, 24)]
          : state.events,
        notifications:
          newStatus === 'Delivered' && emittedEvent
            ? [
                {
                  id: `notif-${Date.now()}`,
                  title: `${active.id} Delivered`,
                  detail: `Arrived safely at ${BUILDING_MAP[seg.to].name} (${active.incoterm}).`,
                  time: state.language === 'vi' ? 'Vừa xong' : 'Just now',
                  read: false,
                },
                ...state.notifications.slice(0, 9),
              ]
            : state.notifications,
      });
    } else {
      set({ shipments: updated });
    }
  },

  selectShipment: (id) =>
    set((state) => {
      const target = state.shipments.find((s) => s.id === id);
      return {
        activeShipmentId: id,
        labIncoterm: target ? target.incoterm : state.labIncoterm,
      };
    }),

  launchMission: (missionId) => {
    const mission = TRADE_MISSIONS.find((m) => m.id === missionId);
    if (!mission) return;
    set((state) => {
      const updated = state.shipments.map((s) =>
        s.id === mission.presetShipment.id
          ? {
              ...s,
              status: 'Preparing' as const,
              currentLocation: s.routeNodes[0] ?? s.origin,
              nextDestination: s.routeNodes[1] ?? null,
              currentSegmentIndex: 0,
              segmentProgress: 0.05,
              overallProgress: 0.01,
              activeException: undefined,
            }
          : s
      );
      return {
        shipments: updated,
        activeShipmentId: mission.presetShipment.id,
        labIncoterm: mission.presetShipment.incoterm,
        activeNav: 'world',
        isPlaying: true,
        followActiveCargo: true,
        events: [
          {
            id: `evt-msn-${Date.now()}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            shipmentId: mission.presetShipment.id,
            type: 'BOOKING_CONFIRMED',
            locationId: mission.presetShipment.origin,
            message: `Launched ${mission.title} (${mission.presetShipment.incoterm}).`,
          },
          ...state.events.slice(0, 24),
        ],
      };
    });
  },

  createCustomShipment: (input) => {
    const routeNodes: BuildingId[] = [input.origin];
    if (input.origin === 'supplier') {
      routeNodes.push('factory', 'packaging', 'warehouse');
    } else if (input.origin === 'factory') {
      routeNodes.push('packaging', 'warehouse');
    } else if (input.origin !== 'warehouse') {
      routeNodes.push('warehouse');
    }

    if (input.transportMode === 'rail') {
      routeNodes.push('rail_terminal', 'customs', 'seaport', 'customs', 'importer');
    } else if (input.transportMode === 'air') {
      routeNodes.push('truck_terminal', 'customs', 'airport', 'customs', 'importer');
    } else if (input.transportMode === 'road') {
      routeNodes.push('truck_terminal', 'distribution');
    } else {
      routeNodes.push('truck_terminal', 'container_yard', 'customs', 'seaport', 'customs', 'importer');
    }

    if (input.destination !== routeNodes[routeNodes.length - 1]) {
      routeNodes.push(input.destination);
    }

    const newId = `SHP-${Math.floor(400 + Math.random() * 500)}`;
    const baseCost =
      input.transportMode === 'air'
        ? 8200
        : input.transportMode === 'sea'
        ? 4400
        : input.transportMode === 'rail'
        ? 3900
        : 2400;

    const newShipment: Shipment = {
      id: newId,
      title: input.title || `${input.cargo} (${input.incoterm})`,
      seller: 'Global Export Partner Ltd.',
      buyer: 'Destination Trade Corp.',
      cargo: input.cargo,
      hsCode: '8471.30.01',
      quantity: input.quantity,
      weightKg: input.weightKg,
      volumeCbm: input.volumeCbm,
      containerType: input.containerType,
      incoterm: input.incoterm,
      direction: input.direction ?? 'export',
      origin: input.origin,
      destination: input.destination,
      transportMode: input.transportMode,
      carrier: input.transportMode === 'air' ? 'SkyCargo Express' : 'OceanLink Carriers',
      freightForwarder: 'Atlas Global Forwarding',
      status: 'Preparing',
      currentLocation: routeNodes[0] ?? input.origin,
      nextDestination: routeNodes[1] ?? null,
      routeNodes,
      currentSegmentIndex: 0,
      segmentProgress: 0.04,
      overallProgress: 0.01,
      estimatedDays: input.transportMode === 'air' ? 4 : 21,
      estimatedCostUsd: baseCost,
      riskLevel: input.incoterm === 'DDP' || input.incoterm === 'EXW' ? 'Medium' : 'Low',
      documents: ['Purchase Order', 'Commercial Invoice', 'Packing List', 'Transport Document'],
    };

    set((state) => ({
      shipments: [newShipment, ...state.shipments],
      activeShipmentId: newId,
      labIncoterm: input.incoterm,
      activeNav: 'world',
      isPlaying: true,
      followActiveCargo: true,
      events: [
        {
          id: `evt-new-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          shipmentId: newId,
          type: 'CARGO_CREATED',
          locationId: input.origin,
          message: `Created custom shipment ${newId} (${input.incoterm}, ${input.transportMode.toUpperCase()}).`,
        },
        ...state.events.slice(0, 24),
      ],
    }));
  },

  updateActiveShipmentIncoterm: (incoterm) =>
    set((state) => ({
      labIncoterm: incoterm,
      shipments: state.shipments.map((s) =>
        s.id === state.activeShipmentId ? { ...s, incoterm } : s
      ),
    })),

  markNotificationsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
    })),

  // Coffee Export Mission 01
  coffeeMission: INITIAL_COFFEE_MISSION,

  startCoffeeMission: () =>
    set((state) => {
      const updated = state.shipments.map((s) =>
        s.id === 'SHP-2026-104'
          ? {
              ...s,
              status: 'Preparing' as const,
              currentLocation: s.routeNodes[0] ?? 'factory',
              nextDestination: s.routeNodes[1] ?? null,
              currentSegmentIndex: 0,
              segmentProgress: 0.08,
              overallProgress: 0.02,
              activeException: undefined,
            }
          : s
      );
      return {
        activeShipmentId: 'SHP-2026-104',
        shipments: updated,
        coffeeMission: {
          ...INITIAL_COFFEE_MISSION,
          phase: 'active',
        },
        events: [
          {
            id: `evt-coffee-start-${Date.now()}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            shipmentId: 'SHP-2026-104',
            type: 'CARGO_CREATED',
            locationId: 'factory',
            message:
              state.language === 'vi'
                ? 'Khởi động Chiến dịch 01: Xuất khẩu 18.45 tấn Cà phê Việt Nam sang Hamburg.'
                : 'Started Mission 01: Export 18.45 MT Vietnamese Coffee to Hamburg.',
          },
          ...state.events.slice(0, 24),
        ],
      };
    }),

  completeCoffeeActionStep: () => {
    const state = get();
    const cm = state.coffeeMission;
    const step = COFFEE_MISSION_STEPS[cm.currentStepIndex];
    if (!step) return;

    const updatedCompleted = cm.completedStepIndices.includes(cm.currentStepIndex)
      ? cm.completedStepIndices
      : [...cm.completedStepIndices, cm.currentStepIndex];

    // Sync world shipment segment if step defines a targetSegmentIndex
    const targetShip = state.shipments.find((s) => s.id === 'SHP-2026-104');
    let nextShipments = state.shipments;
    if (targetShip && typeof step.targetSegmentIndex === 'number') {
      const segments = buildRouteSegments(
        targetShip.routeNodes,
        targetShip.transportMode,
        targetShip.direction ?? 'export'
      );
      const clamped = Math.max(0, Math.min(step.targetSegmentIndex, Math.max(0, segments.length - 1)));
      const seg = segments[clamped];
      if (seg) {
        const isLastStep = cm.currentStepIndex >= COFFEE_MISSION_STEPS.length - 1;
        nextShipments = state.shipments.map((s) =>
          s.id === 'SHP-2026-104'
            ? {
                ...s,
                status: isLastStep ? 'Delivered' : seg.statusOnEnter,
                currentLocation: isLastStep ? seg.to : seg.from,
                nextDestination: isLastStep ? null : seg.to,
                currentSegmentIndex: clamped,
                segmentProgress: isLastStep ? 1 : 0.35,
                overallProgress: isLastStep ? 1 : (clamped + 0.35) / Math.max(1, segments.length),
              }
            : s
        );
      }
    }

    const isFinal = step.actionType === 'complete';
    set({
      shipments: nextShipments,
      coffeeMission: {
        ...cm,
        completedStepIndices: updatedCompleted,
        stepAnswered: true,
        phase: isFinal ? 'completed' : cm.phase,
        lastFeedbackVi: isFinal
          ? 'Chúc mừng! Lô hàng Cà phê đã cập cảng Hamburg an toàn.'
          : 'Đã xác nhận nghiệp vụ và đồng bộ trạng thái lên Mô hình 3D.',
        lastFeedbackEn: isFinal
          ? 'Congratulations! The coffee shipment arrived safely at Hamburg Port.'
          : 'Operational step confirmed and synchronized with the 3D World.',
      },
      events: [
        {
          id: `evt-cm-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          shipmentId: 'SHP-2026-104',
          type: 'BOOKING_CONFIRMED',
          locationId: step.worldFocusBuilding,
          message: state.language === 'vi' ? step.titleVi : step.titleEn,
        },
        ...state.events.slice(0, 24),
      ],
    });

    if (isFinal) {
      get().awardLearningProgress(
        'mission_coffee_01_complete',
        250,
        'International Trade',
        state.language === 'vi'
          ? 'Hoàn thành Chiến dịch 01: Xuất khẩu Cà phê Việt Nam sang Đức (15 bước)'
          : 'Completed Mission 01: Vietnamese Coffee Export to Germany (15 Steps)',
        'Coffee Export Master'
      );
    }
  },

  submitCoffeeChoice: (stepId, choice) => {
    const state = get();
    const cm = state.coffeeMission;
    const step = COFFEE_MISSION_STEPS[cm.currentStepIndex];
    if (!step) return;

    const alreadyAnsweredStep = Boolean(cm.choices[stepId]);
    const nextCost = alreadyAnsweredStep ? cm.scoreCostUsd : Math.max(500, cm.scoreCostUsd + choice.costDeltaUsd);
    const nextDays = alreadyAnsweredStep ? cm.scoreTimeDays : Math.max(3, cm.scoreTimeDays + choice.timeDeltaDays);
    const nextRisk = alreadyAnsweredStep
      ? cm.scoreRisk
      : Math.max(5, Math.min(95, cm.scoreRisk + choice.riskDelta));
    const nextQuality = alreadyAnsweredStep
      ? cm.decisionQuality
      : Math.max(10, Math.min(100, cm.decisionQuality + choice.qualityScoreDelta));

    const updatedCompleted = cm.completedStepIndices.includes(cm.currentStepIndex)
      ? cm.completedStepIndices
      : [...cm.completedStepIndices, cm.currentStepIndex];

    // Update actual 3D world shipment based on player choice!
    const nextShipments = state.shipments.map((s) => {
      if (s.id !== 'SHP-2026-104') return s;
      const nextMode = choice.modeOverride ?? s.transportMode;
      const nextNodes = choice.modeOverride ? routeNodesForMode(nextMode) : s.routeNodes;
      const nextIncoterm = choice.incotermOverride ?? s.incoterm;
      const nextContainer = choice.containerOverride ?? s.containerType;
      const segIdx = Math.min(
        step.targetSegmentIndex ?? s.currentSegmentIndex,
        Math.max(0, nextNodes.length - 2)
      );
      return {
        ...s,
        incoterm: nextIncoterm,
        transportMode: nextMode,
        routeNodes: nextNodes,
        containerType: nextContainer,
        carrier:
          nextMode === 'air'
            ? 'SkyCargo Express'
            : nextMode === 'rail'
            ? 'EuroRail Intermodal'
            : 'OceanLink Carriers',
        currentSegmentIndex: segIdx,
        currentLocation: nextNodes[segIdx] ?? s.origin,
        nextDestination: nextNodes[segIdx + 1] ?? null,
        estimatedCostUsd: nextCost,
        estimatedDays: nextDays,
        riskLevel: nextRisk >= 55 ? ('High' as const) : nextRisk >= 32 ? ('Medium' as const) : ('Low' as const),
      };
    });

    set({
      shipments: nextShipments,
      labIncoterm: choice.incotermOverride ?? state.labIncoterm,
      coffeeMission: {
        ...cm,
        completedStepIndices: updatedCompleted,
        choices: { ...cm.choices, [stepId]: choice.id },
        scoreCostUsd: nextCost,
        scoreTimeDays: nextDays,
        scoreRisk: nextRisk,
        decisionQuality: nextQuality,
        lastFeedbackVi: choice.feedbackVi,
        lastFeedbackEn: choice.feedbackEn,
        stepAnswered: true,
      },
      events: [
        {
          id: `evt-cm-choice-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          shipmentId: 'SHP-2026-104',
          type: 'BOOKING_CONFIRMED',
          locationId: step.worldFocusBuilding,
          message: state.language === 'vi' ? choice.labelVi : choice.labelEn,
        },
        ...state.events.slice(0, 24),
      ],
    });
  },

  advanceCoffeeStep: () =>
    set((state) => {
      const nextIdx = Math.min(COFFEE_MISSION_STEPS.length - 1, state.coffeeMission.currentStepIndex + 1);
      const nextStep = COFFEE_MISSION_STEPS[nextIdx];
      return {
        coffeeMission: {
          ...state.coffeeMission,
          currentStepIndex: nextIdx,
          stepAnswered: Boolean(state.coffeeMission.choices[nextStep.id]) ||
            state.coffeeMission.completedStepIndices.includes(nextIdx),
          lastFeedbackVi: null,
          lastFeedbackEn: null,
        },
      };
    }),

  resetCoffeeMission: () =>
    set((state) => ({
      coffeeMission: { ...INITIAL_COFFEE_MISSION, phase: 'active' },
      shipments: state.shipments.map((s) =>
        s.id === 'SHP-2026-104'
          ? {
              ...TRADE_MISSIONS[0].presetShipment,
              status: 'Preparing',
              currentLocation: 'factory',
              nextDestination: 'warehouse',
              currentSegmentIndex: 0,
              segmentProgress: 0.08,
              overallProgress: 0.02,
            }
          : s
      ),
    })),

  stakeholderRelationships: INITIAL_RELATIONSHIPS,

  adjustStakeholderRelationship: (role, delta) =>
    set((state) => {
      const curr = state.stakeholderRelationships[role] ?? 75;
      return {
        stakeholderRelationships: {
          ...state.stakeholderRelationships,
          [role]: Math.max(10, Math.min(100, curr + delta)),
        },
      };
    }),

  applyIncidentDecision: (incident, option) =>
    set((state) => {
      const relDelta =
        option.relationshipImpact === 'Improved'
          ? 8
          : option.relationshipImpact === 'Strained'
          ? -12
          : 0;

      const updatedShipments = state.shipments.map((s) => {
        if (s.id !== state.activeShipmentId) return s;
        const nextCost = Math.max(0, s.estimatedCostUsd + option.costImpactUsd);
        const nextDays = Math.max(1, s.estimatedDays + Math.round(option.timeImpactHours / 24));
        const nextRisk: Shipment['riskLevel'] =
          option.riskImpact === 'Increased'
            ? 'High'
            : option.riskImpact === 'Reduced'
            ? 'Low'
            : s.riskLevel;
        return {
          ...s,
          estimatedCostUsd: nextCost,
          estimatedDays: nextDays,
          riskLevel: nextRisk,
          status: option.resultingStatus,
          activeException:
            option.resultingStatus === 'Exception'
              ? state.language === 'vi'
                ? incident.titleVi ?? incident.title
                : incident.title
              : undefined,
        };
      });

      // Map incident building to primary stakeholder trust
      const roleMap: Partial<Record<BuildingId, string>> = {
        truck_terminal: 'Trucking Company',
        seaport: 'Shipping Line',
        container_yard: 'Shipping Line',
        customs: 'Customs Officer',
        freight_forwarder: 'Freight Forwarder',
        bank: 'Bank',
        insurance: 'Insurance Provider',
        importer: 'Buyer',
        airport: 'Freight Forwarder',
      };
      const targetRole = roleMap[incident.buildingId] ?? 'Freight Forwarder';
      const nextRel = Math.max(
        10,
        Math.min(100, (state.stakeholderRelationships[targetRole] ?? 75) + relDelta)
      );

      return {
        shipments: updatedShipments,
        stakeholderRelationships: {
          ...state.stakeholderRelationships,
          [targetRole]: nextRel,
        },
        events: [
          {
            id: `evt-inc-${Date.now()}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            shipmentId: state.activeShipmentId,
            type: option.resultingStatus === 'Exception' ? 'CUSTOMS_HOLD' : 'CARGO_RELEASED',
            locationId: incident.buildingId,
            message: `${state.language === 'vi' ? incident.titleVi ?? incident.title : incident.title}: ${
              state.language === 'vi' ? option.labelVi ?? option.label : option.label
            } (+$${option.costImpactUsd.toLocaleString()})`,
          },
          ...state.events.slice(0, 24),
        ],
      };
    }),

  // Phase 1 & 2: Workplace Roleplay & Communication Center
  playerRoleId: 'junior_coordinator',
  playerMetrics: { ...INITIAL_PLAYER_METRICS },
  activeContactId: 'supervisor',
  conversations: cloneInitialConversations(),
  activeNodeByContact: { ...CONTACT_INITIAL_NODES },
  dailyTasks: INITIAL_DAILY_TASKS.map((t) => ({ ...t })),
  deadlines: INITIAL_DEADLINES.map((d) => ({ ...d })),
  verifiedDocuments: [],
  discoveredIntel: [...INITIAL_DISCOVERED_INTEL],
  notifiedMilestones: [],

  setPlayerRole: (roleId) =>
    set((state) => {
      const roleDef = PLAYER_ROLES[roleId];
      if (!roleDef) return state;
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const sysMsg: ChatMessage = {
        id: `msg-sys-role-${Date.now()}`,
        contactId: 'system',
        sender: 'system',
        senderName: 'LOGI WORLD TMS',
        senderRole: 'HR & Desk Assignment',
        timestamp: nowStr,
        shipmentId: state.activeShipmentId,
        urgency: 'normal',
        text: `Role updated to ${roleDef.jobTitle} (${roleDef.company}). Focus contacts highlighted in workspace.`,
        textVi: `Đã chuyển vai trò sang ${roleDef.jobTitleVi} (${roleDef.company}). Các đối tác trọng tâm đã được cập nhật.`,
        read: state.activeNav === 'roleplay' && state.activeContactId === 'system',
      };
      return {
        playerRoleId: roleId,
        conversations: {
          ...state.conversations,
          system: [...state.conversations.system, sysMsg],
        },
      };
    }),

  selectContact: (contactId) =>
    set((state) => ({
      activeContactId: contactId,
      conversations: {
        ...state.conversations,
        [contactId]: state.conversations[contactId].map((m) => ({ ...m, read: true })),
      },
    })),

  verifyDocument: (docId, docTitle) => {
    const state = get();
    if (state.verifiedDocuments.includes(docId)) return;
    const nextVerified = [...state.verifiedDocuments, docId];
    const intelId = `intel_doc_${docId}`;
    const hasIntel = state.discoveredIntel.some((i) => i.id === intelId);
    const nextIntel = hasIntel
      ? state.discoveredIntel
      : [
          ...state.discoveredIntel,
          {
            id: intelId,
            text: `Verified document: ${docTitle}`,
            textVi: `Đã kiểm tra & xác thực chứng từ: ${docTitle}`,
            source: 'Document Inspector',
          },
        ];

    set({
      verifiedDocuments: nextVerified,
      discoveredIntel: nextIntel,
      playerMetrics: applyMetricDeltas(state.playerMetrics, { docAccuracy: 4 }),
      events: [
        {
          id: `evt-doc-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          shipmentId: state.activeShipmentId,
          type: 'DOCUMENT_ISSUED',
          locationId: 'freight_forwarder',
          message:
            state.language === 'vi'
              ? `Đã kiểm tra và lưu trữ chứng từ: ${docTitle}.`
              : `Verified and archived trade document: ${docTitle}.`,
        },
        ...state.events.slice(0, 24),
      ],
    });

    get().awardLearningProgress(
      `doc_verify_${docId}`,
      25,
      'Documentation',
      state.language === 'vi'
        ? `Kiểm tra & xác thực chứng từ ${docTitle}`
        : `Verified trade document ${docTitle}`
    );
  },

  sendOptionReply: (contactId, option) => {
    const state = get();
    const persona = STAKEHOLDER_PERSONAS[contactId];
    const playerRole = PLAYER_ROLES[state.playerRoleId];
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const playerTitle = state.language === 'vi' ? playerRole.jobTitleVi : playerRole.jobTitle;

    const playerMsg: ChatMessage = {
      id: `msg-pl-${Date.now()}`,
      contactId,
      sender: 'player',
      senderName: playerTitle,
      senderRole: playerRole.company,
      timestamp: nowStr,
      shipmentId: state.activeShipmentId,
      text: option.messageText,
      textVi: option.messageTextVi,
      read: true,
      feedbackNote: {
        quality: option.quality,
        text: option.feedback,
        textVi: option.feedbackVi,
        conceptTag: option.conceptTag,
        conceptTagVi: option.conceptTagVi,
      },
    };

    const npcMsg: ChatMessage = {
      id: `msg-npc-${Date.now() + 1}`,
      contactId,
      sender: 'npc',
      senderName: persona.name,
      senderRole: `${persona.jobTitle} · ${persona.company}`,
      timestamp: nowStr,
      shipmentId: state.activeShipmentId,
      urgency: option.followUpUrgency ?? 'normal',
      text: option.followUpReply,
      textVi: option.followUpReplyVi,
      read: state.activeNav === 'roleplay' && state.activeContactId === contactId,
    };

    const nextTasks =
      option.completesTaskId && option.quality !== 'risky'
        ? state.dailyTasks.map((t) =>
            t.id === option.completesTaskId ? { ...t, completed: true } : t
          )
        : state.dailyTasks;

    const completedCount = nextTasks.filter((t) => t.completed).length;
    const taskPct = Math.round((completedCount / Math.max(1, nextTasks.length)) * 100);

    const nextMetrics = applyMetricDeltas(state.playerMetrics, option.metricDeltas);
    nextMetrics.taskCompletion = Math.max(nextMetrics.taskCompletion, taskPct);

    const nextRel = clampScore(
      (state.stakeholderRelationships[persona.relationshipKey] ?? 75) + option.relationshipDelta
    );

    const nextIntel =
      option.unlocksIntel && !state.discoveredIntel.some((i) => i.text === option.unlocksIntel)
        ? [
            ...state.discoveredIntel,
            {
              id: `intel-${Date.now()}`,
              text: option.unlocksIntel,
              textVi: option.unlocksIntelVi ?? option.unlocksIntel,
              source: persona.name,
            },
          ]
        : state.discoveredIntel;

    const nextVerifiedDocs =
      option.actionEffect?.docId && !state.verifiedDocuments.includes(option.actionEffect.docId)
        ? [...state.verifiedDocuments, option.actionEffect.docId]
        : state.verifiedDocuments;

    const nextNodeId = option.nextNodeId
      ? option.nextNodeId
      : option.quality === 'optimal'
      ? null
      : state.activeNodeByContact[contactId];

    set({
      conversations: {
        ...state.conversations,
        [contactId]: [...state.conversations[contactId], playerMsg, npcMsg],
      },
      activeNodeByContact: {
        ...state.activeNodeByContact,
        [contactId]: nextNodeId,
      },
      dailyTasks: nextTasks,
      playerMetrics: nextMetrics,
      stakeholderRelationships: {
        ...state.stakeholderRelationships,
        [persona.relationshipKey]: nextRel,
      },
      discoveredIntel: nextIntel,
      verifiedDocuments: nextVerifiedDocs,
      events: [
        {
          id: `evt-wp-${Date.now()}`,
          timestamp: nowStr,
          shipmentId: state.activeShipmentId,
          type: 'BOOKING_CONFIRMED',
          locationId: persona.linkedBuildingId ?? 'freight_forwarder',
          message:
            state.language === 'vi'
              ? `${persona.name}: ${option.labelVi}`
              : `${persona.name}: ${option.label}`,
        },
        ...state.events.slice(0, 24),
      ],
    });

    if (option.quality === 'optimal') {
      get().awardLearningProgress(
        `wp_opt_${contactId}_${option.id}`,
        45,
        'Documentation',
        state.language === 'vi'
          ? `Phối hợp chuẩn nghiệp vụ với ${persona.name} (${persona.company})`
          : `Coordinated operational handover with ${persona.name} (${persona.company})`
      );
    }
  },

  sendFreeTextReply: (contactId, rawText) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const state = get();
    const persona = STAKEHOLDER_PERSONAS[contactId];
    const playerRole = PLAYER_ROLES[state.playerRoleId];
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const playerTitle = state.language === 'vi' ? playerRole.jobTitleVi : playerRole.jobTitle;
    const activeNodeId = state.activeNodeByContact[contactId];
    const node = activeNodeId ? CONVERSATION_NODES[activeNodeId] : undefined;

    if (!node || !node.freeTextEvaluator) {
      const playerMsg: ChatMessage = {
        id: `msg-pl-free-${Date.now()}`,
        contactId,
        sender: 'player',
        senderName: playerTitle,
        senderRole: playerRole.company,
        timestamp: nowStr,
        shipmentId: state.activeShipmentId,
        text: trimmed,
        textVi: trimmed,
        read: true,
      };
      const firstKnownEn = persona.knownInfo[0] ?? 'Current operational specs remain on track.';
      const firstKnownVi =
        persona.knownInfoVi[0] ?? 'Các thông số vận hành hiện tại vẫn đang đi đúng tiến độ.';
      const npcMsg: ChatMessage = {
        id: `msg-npc-free-${Date.now() + 1}`,
        contactId,
        sender: 'npc',
        senderName: persona.name,
        senderRole: `${persona.jobTitle} · ${persona.company}`,
        timestamp: nowStr,
        shipmentId: state.activeShipmentId,
        text: `Noted on ${state.activeShipmentId}. From my side (${persona.company}): ${firstKnownEn}`,
        textVi: `Đã ghi nhận cho lô ${state.activeShipmentId}. Phía ${persona.company} cập nhật: ${firstKnownVi}`,
        read: state.activeNav === 'roleplay' && state.activeContactId === contactId,
      };
      set({
        conversations: {
          ...state.conversations,
          [contactId]: [...state.conversations[contactId], playerMsg, npcMsg],
        },
        playerMetrics: applyMetricDeltas(state.playerMetrics, { communication: 1 }),
      });
      return;
    }

    const rule = node.freeTextEvaluator;
    const lower = trimmed.toLowerCase();
    const matchedGroups = rule.requiredKeywords.map((group) =>
      group.some((kw) => lower.includes(kw.toLowerCase()))
    );
    const hitCount = matchedGroups.filter(Boolean).length;

    const quality: 'optimal' | 'acceptable' | 'risky' =
      hitCount >= rule.minMatchesForOptimal
        ? 'optimal'
        : hitCount >= 1
        ? 'acceptable'
        : 'risky';

    const missingEn = rule.missingHints.filter((_, idx) => !matchedGroups[idx]);
    const missingVi = rule.missingHintsVi.filter((_, idx) => !matchedGroups[idx]);

    const fbEn =
      quality === 'optimal'
        ? rule.optimalFeedback
        : quality === 'acceptable'
        ? rule.partialFeedback
        : rule.weakFeedback;
    const fbVi =
      quality === 'optimal'
        ? rule.optimalFeedbackVi
        : quality === 'acceptable'
        ? rule.partialFeedbackVi
        : rule.weakFeedbackVi;
    const npcEn =
      quality === 'optimal'
        ? rule.followUpOptimal
        : quality === 'acceptable'
        ? rule.followUpPartial
        : rule.followUpWeak;
    const npcVi =
      quality === 'optimal'
        ? rule.followUpOptimalVi
        : quality === 'acceptable'
        ? rule.followUpPartialVi
        : rule.followUpWeakVi;

    const playerMsg: ChatMessage = {
      id: `msg-pl-free-${Date.now()}`,
      contactId,
      sender: 'player',
      senderName: playerTitle,
      senderRole: playerRole.company,
      timestamp: nowStr,
      shipmentId: state.activeShipmentId,
      text: trimmed,
      textVi: trimmed,
      read: true,
      feedbackNote: {
        quality,
        text: fbEn,
        textVi: fbVi,
        conceptTag: 'Operational Communication Check',
        conceptTagVi: 'Đánh giá Tin nhắn Nghiệp vụ',
        missingItems: state.language === 'vi' ? missingVi : missingEn,
      },
    };

    const npcMsg: ChatMessage = {
      id: `msg-npc-free-${Date.now() + 1}`,
      contactId,
      sender: 'npc',
      senderName: persona.name,
      senderRole: `${persona.jobTitle} · ${persona.company}`,
      timestamp: nowStr,
      shipmentId: state.activeShipmentId,
      text: npcEn,
      textVi: npcVi,
      read: state.activeNav === 'roleplay' && state.activeContactId === contactId,
    };

    const nextTasks =
      quality === 'optimal' && rule.completesTaskId
        ? state.dailyTasks.map((t) =>
            t.id === rule.completesTaskId ? { ...t, completed: true } : t
          )
        : state.dailyTasks;

    const completedCount = nextTasks.filter((t) => t.completed).length;
    const taskPct = Math.round((completedCount / Math.max(1, nextTasks.length)) * 100);

    const nextMetrics = applyMetricDeltas(
      state.playerMetrics,
      quality === 'optimal'
        ? { communication: 5, docAccuracy: 4 }
        : quality === 'acceptable'
        ? { communication: 2 }
        : { communication: -2 }
    );
    nextMetrics.taskCompletion = Math.max(nextMetrics.taskCompletion, taskPct);

    const nextRel = clampScore(
      (state.stakeholderRelationships[persona.relationshipKey] ?? 75) +
        (quality === 'optimal' ? 8 : quality === 'acceptable' ? 2 : -4)
    );

    const nextIntel =
      quality === 'optimal' &&
      rule.unlocksIntel &&
      !state.discoveredIntel.some((i) => i.text === rule.unlocksIntel)
        ? [
            ...state.discoveredIntel,
            {
              id: `intel-free-${Date.now()}`,
              text: rule.unlocksIntel,
              textVi: rule.unlocksIntelVi ?? rule.unlocksIntel,
              source: persona.name,
            },
          ]
        : state.discoveredIntel;

    set({
      conversations: {
        ...state.conversations,
        [contactId]: [...state.conversations[contactId], playerMsg, npcMsg],
      },
      activeNodeByContact: {
        ...state.activeNodeByContact,
        [contactId]: quality === 'optimal' ? null : activeNodeId ?? null,
      },
      dailyTasks: nextTasks,
      playerMetrics: nextMetrics,
      stakeholderRelationships: {
        ...state.stakeholderRelationships,
        [persona.relationshipKey]: nextRel,
      },
      discoveredIntel: nextIntel,
    });

    if (quality === 'optimal') {
      get().awardLearningProgress(
        `wp_free_${contactId}_${activeNodeId}`,
        50,
        'Documentation',
        state.language === 'vi'
          ? `Soạn phản hồi nghiệp vụ đạt chuẩn cho ${persona.name}`
          : `Sent complete operational update to ${persona.name}`
      );
    }
  },

  executeWorkplaceAction: (contactId, action) => {
    const state = get();
    const persona = STAKEHOLDER_PERSONAS[contactId];
    const playerRole = PLAYER_ROLES[state.playerRoleId];
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const playerTitle = state.language === 'vi' ? playerRole.jobTitleVi : playerRole.jobTitle;

    if (action.actionType === 'inspect_3d_node' && action.buildingId) {
      get().selectBuilding(action.buildingId, true, true, 'export');
      set({ activeNav: 'world' });
      return;
    }

    const playerMsg: ChatMessage = {
      id: `msg-pl-act-${Date.now()}`,
      contactId,
      sender: 'player',
      senderName: playerTitle,
      senderRole: playerRole.company,
      timestamp: nowStr,
      shipmentId: state.activeShipmentId,
      text: action.confirmMessage,
      textVi: action.confirmMessageVi,
      read: true,
      feedbackNote: {
        quality: 'optimal',
        text: 'Operational action logged and synchronized with shipment record.',
        textVi: 'Thao tác nghiệp vụ đã được ghi nhận và đồng bộ lên hồ sơ lô hàng.',
        conceptTag: 'Action Execution',
        conceptTagVi: 'Thực thi Nghiệp vụ',
      },
    };

    const npcMsg: ChatMessage = {
      id: `msg-npc-act-${Date.now() + 1}`,
      contactId,
      sender: 'npc',
      senderName: persona.name,
      senderRole: `${persona.jobTitle} · ${persona.company}`,
      timestamp: nowStr,
      shipmentId: state.activeShipmentId,
      text: action.npcReply,
      textVi: action.npcReplyVi,
      read: state.activeNav === 'roleplay' && state.activeContactId === contactId,
    };

    const nextTasks = action.completesTaskId
      ? state.dailyTasks.map((t) =>
          t.id === action.completesTaskId ? { ...t, completed: true } : t
        )
      : state.dailyTasks;

    const completedCount = nextTasks.filter((t) => t.completed).length;
    const taskPct = Math.round((completedCount / Math.max(1, nextTasks.length)) * 100);

    const nextMetrics = applyMetricDeltas(state.playerMetrics, {
      docAccuracy: 4,
      communication: 3,
    });
    nextMetrics.taskCompletion = Math.max(nextMetrics.taskCompletion, taskPct);

    const nextVerifiedDocs =
      action.docId && !state.verifiedDocuments.includes(action.docId)
        ? [...state.verifiedDocuments, action.docId]
        : state.verifiedDocuments;

    const nextIntel =
      action.unlocksIntel && !state.discoveredIntel.some((i) => i.text === action.unlocksIntel)
        ? [
            ...state.discoveredIntel,
            {
              id: `intel-act-${Date.now()}`,
              text: action.unlocksIntel,
              textVi: action.unlocksIntelVi ?? action.unlocksIntel,
              source: persona.name,
            },
          ]
        : state.discoveredIntel;

    set({
      conversations: {
        ...state.conversations,
        [contactId]: [...state.conversations[contactId], playerMsg, npcMsg],
      },
      activeNodeByContact: {
        ...state.activeNodeByContact,
        [contactId]: null,
      },
      dailyTasks: nextTasks,
      playerMetrics: nextMetrics,
      verifiedDocuments: nextVerifiedDocs,
      discoveredIntel: nextIntel,
      stakeholderRelationships: {
        ...state.stakeholderRelationships,
        [persona.relationshipKey]: clampScore(
          (state.stakeholderRelationships[persona.relationshipKey] ?? 75) + 7
        ),
      },
      events: [
        {
          id: `evt-act-${Date.now()}`,
          timestamp: nowStr,
          shipmentId: state.activeShipmentId,
          type: 'DOCUMENT_ISSUED',
          locationId: persona.linkedBuildingId ?? 'freight_forwarder',
          message: state.language === 'vi' ? action.labelVi : action.label,
        },
        ...state.events.slice(0, 24),
      ],
    });

    get().awardLearningProgress(
      `wp_act_${action.id}`,
      40,
      'Documentation',
      state.language === 'vi' ? action.labelVi : action.label
    );
  },

  resetWorkplaceComms: () =>
    set({
      conversations: cloneInitialConversations(),
      activeNodeByContact: { ...CONTACT_INITIAL_NODES },
      dailyTasks: INITIAL_DAILY_TASKS.map((t) => ({ ...t })),
      deadlines: INITIAL_DEADLINES.map((d) => ({ ...d })),
      verifiedDocuments: [],
      discoveredIntel: [...INITIAL_DISCOVERED_INTEL],
      playerMetrics: { ...INITIAL_PLAYER_METRICS },
      notifiedMilestones: [],
      activeContactId: 'supervisor',
    }),

  labIncoterm: 'FOB',
  compareIncoterm: 'CIF',
  setLabIncoterm: (code) => set({ labIncoterm: code }),
  setCompareIncoterm: (code) => set({ compareIncoterm: code }),

  academyTab: 'knowledge',
  selectedKnowledgeId: 'k_port_terminal',
  selectedIncidentId: 'inc_truck_breakdown',

  openKnowledgeTopic: (topicId) =>
    set({
      activeNav: 'academy',
      academyTab: 'knowledge',
      selectedKnowledgeId: topicId,
    }),

  openIncidentScenario: (incidentId) =>
    set({
      activeNav: 'incidents',
      selectedIncidentId: incidentId,
    }),

  setAcademyTab: (tab) => set({ academyTab: tab }),

  xp: 320,
  skills: {
    Transportation: 35,
    Warehouse: 40,
    'International Trade': 45,
    Customs: 25,
    Documentation: 30,
    'Trade Finance': 20,
    'Supply Chain Planning': 30,
    'Risk Management': 25,
  },
  completedIds: [],
  achievements: ['First World Exploration'],
  history: [
    {
      id: 'hist-init',
      timestamp: 'Today',
      category: 'International Trade',
      action: 'Initialized LOGI WORLD Command Sandbox',
      xpEarned: 50,
    },
  ],

  awardLearningProgress: (completionKey, xpAmount, skill, actionDescription, achievementTitle) => {
    const state = get();
    if (state.completedIds.includes(completionKey)) {
      return false;
    }
    const nextSkillVal = Math.min(100, (state.skills[skill] ?? 0) + Math.round(xpAmount / 10));
    const nextAchievements =
      achievementTitle && !state.achievements.includes(achievementTitle)
        ? [...state.achievements, achievementTitle]
        : state.achievements;

    set({
      xp: state.xp + xpAmount,
      completedIds: [...state.completedIds, completionKey],
      skills: {
        ...state.skills,
        [skill]: nextSkillVal,
      },
      achievements: nextAchievements,
      history: [
        {
          id: `hist-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          category: skill,
          action: actionDescription,
          xpEarned: xpAmount,
        },
        ...state.history.slice(0, 29),
      ],
      notifications: [
        {
          id: `notif-xp-${Date.now()}`,
          title: `+${xpAmount} XP · ${skill}`,
          detail: actionDescription,
          time: state.language === 'vi' ? 'Vừa xong' : 'Just now',
          read: false,
        },
        ...state.notifications.slice(0, 9),
      ],
    });
    return true;
  },
}));
