export type NavSection =
  | 'world'
  | 'academy'
  | 'missions'
  | 'flow_lab'
  | 'roleplay'
  | 'incidents'
  | 'progress';

export type DistrictId =
  | 'industrial'
  | 'warehouse'
  | 'transport'
  | 'port'
  | 'air_cargo'
  | 'trade_business'
  | 'regulatory'
  | 'destination';

export type BuildingId =
  | 'supplier'
  | 'factory'
  | 'packaging'
  | 'warehouse'
  | 'distribution'
  | 'fulfillment'
  | 'truck_terminal'
  | 'rail_terminal'
  | 'container_yard'
  | 'seaport'
  | 'airport'
  | 'freight_forwarder'
  | 'bank'
  | 'insurance'
  | 'customs'
  | 'importer'
  | 'retail';

export type VehicleType =
  | 'container_truck'
  | 'dry_van_truck'
  | 'reefer_truck'
  | 'box_truck'
  | 'delivery_van'
  | 'container_train'
  | 'freight_train'
  | 'container_ship'
  | 'cargo_aircraft'
  | 'forklift';

export type ContainerType =
  | "20' GP"
  | "40' GP"
  | "40' HC"
  | 'Reefer'
  | 'Open Top'
  | 'Flat Rack'
  | 'Tank Container';

export type TransportMode = 'sea' | 'air' | 'rail' | 'road' | 'multimodal';

export type IncotermCode =
  | 'EXW'
  | 'FCA'
  | 'FAS'
  | 'FOB'
  | 'CFR'
  | 'CIF'
  | 'CPT'
  | 'CIP'
  | 'DAP'
  | 'DPU'
  | 'DDP';

export type ShipmentStatus =
  | 'Created'
  | 'Preparing'
  | 'Ready for Pickup'
  | 'In Transit'
  | 'At Port'
  | 'Customs Clearance'
  | 'Loading'
  | 'Loaded'
  | 'Departed'
  | 'Approaching Destination'
  | 'Arrived'
  | 'Unloading'
  | 'Released'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Exception';

export type SimEventType =
  | 'CARGO_CREATED'
  | 'PRODUCTION_COMPLETED'
  | 'CARGO_PACKED'
  | 'CARGO_RECEIVED_AT_WAREHOUSE'
  | 'BOOKING_CONFIRMED'
  | 'TRUCK_DISPATCHED'
  | 'TRUCK_ARRIVED'
  | 'CUSTOMS_SUBMITTED'
  | 'CUSTOMS_HOLD'
  | 'CARGO_LOADED'
  | 'VESSEL_DEPARTED'
  | 'VESSEL_ARRIVED'
  | 'CARGO_RELEASED'
  | 'DOCUMENT_ISSUED'
  | 'DELIVERY_COMPLETED';

export type SkillCategory =
  | 'Transportation'
  | 'Warehouse'
  | 'International Trade'
  | 'Customs'
  | 'Documentation'
  | 'Trade Finance'
  | 'Supply Chain Planning'
  | 'Risk Management';

export interface BuildingData {
  id: BuildingId;
  name: string;
  shortName: string;
  district: DistrictId;
  districtLabel: string;
  position: [number, number, number];
  size: [number, number, number];
  accentColor: string;
  functionSummary: string;
  supplyChainRole: string;
  stakeholders: string[];
  cargoFlows: {
    inbound: string[];
    outbound: string[];
  };
  documents: string[];
  equipment: string[];
  relatedKnowledgeId: string;
  relatedIncidentId?: string;
  relatedMissionId?: string;
}

export interface RouteSegment {
  from: BuildingId;
  to: BuildingId;
  fromDistrict?: DistrictSide;
  toDistrict?: DistrictSide;
  mode: TransportMode;
  vehicle: VehicleType;
  waypoints: [number, number, number][];
  stageLabel: string;
  stageLabelVi?: string;
  statusOnEnter: ShipmentStatus;
  eventOnEnter: SimEventType;
  durationSec: number;
  isStationaryDock?: boolean;
  dockHeading?: [number, number, number];
}

export interface Shipment {
  id: string;
  title: string;
  seller: string;
  buyer: string;
  cargo: string;
  hsCode: string;
  quantity: string;
  weightKg: number;
  volumeCbm: number;
  containerType: ContainerType;
  incoterm: IncotermCode;
  direction?: DistrictSide;
  origin: BuildingId;
  destination: BuildingId;
  transportMode: TransportMode;
  carrier: string;
  freightForwarder: string;
  status: ShipmentStatus;
  currentLocation: BuildingId;
  nextDestination: BuildingId | null;
  routeNodes: BuildingId[];
  currentSegmentIndex: number;
  segmentProgress: number; // 0..1 within current segment
  overallProgress: number; // 0..1 across entire route
  estimatedDays: number;
  estimatedCostUsd: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  documents: string[];
  activeException?: string;
}

export interface SimulationEvent {
  id: string;
  timestamp: string;
  shipmentId: string;
  type: SimEventType;
  locationId: BuildingId;
  message: string;
}

export type VisualizationLayer =
  | 'cargoFlow'
  | 'costAllocation'
  | 'riskTransfer'
  | 'documents'
  | 'labels'
  | 'emissions';

export type IncotermLayer =
  | 'cargo'
  | 'cost'
  | 'risk'
  | 'operational'
  | 'document'
  | 'information'
  | 'payment'
  | 'emissions';

export interface IncotermStageCheckpoint {
  stageName: string;
  nodeIndex: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface IncotermRule {
  code: IncotermCode;
  name: string;
  modeGroup: 'any_mode' | 'sea_inland_waterway';
  modeLabel: string;
  summary: string;
  deliveryPoint: string;
  namedPlaceContext: string;
  riskTransferNodeIndex: number; // index along 7-step chain [0..6]
  costTransferNodeIndex: number; // index along 7-step chain [0..6]
  riskTransferLabel: string;
  costTransferLabel: string;
  sellerResponsibilities: string[];
  buyerResponsibilities: string[];
  transportResponsibility: 'Buyer' | 'Seller';
  exportClearance: 'Buyer' | 'Seller';
  importClearance: 'Buyer' | 'Seller';
  insuranceObligation: string;
  commonMistakes: string[];
  layerNotes: Record<IncotermLayer, string>;
  checkpoint: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  stageCheckpoints?: IncotermStageCheckpoint[];
}

export interface KnowledgeNode {
  id: string;
  title: string;
  titleVi?: string;
  category:
    | 'Port Operations'
    | 'Warehouse & Inventory'
    | 'Transport Modes'
    | 'Customs & Compliance'
    | 'Trade Finance'
    | 'E-Commerce Fulfillment'
    | 'Green Logistics & CBAM';
  categoryVi?: string;
  relatedBuildingId: BuildingId;
  definition: string;
  definitionVi?: string;
  explanation: string;
  explanationVi?: string;
  example: string;
  exampleVi?: string;
  relatedConcepts: string[];
  relatedConceptsVi?: string[];
  commonMistakes: string[];
  commonMistakesVi?: string[];
  quiz: {
    question: string;
    questionVi?: string;
    options: string[];
    optionsVi?: string[];
    correctIndex: number;
    explanation: string;
    explanationVi?: string;
  };
}

export interface WorkflowStage {
  id: string;
  order: number;
  title: string;
  process: 'export' | 'import';
  parallelGroup?: string;
  purpose: string;
  responsibleParty: string;
  requiredInfo: string[];
  requiredDocuments: string[];
  commonErrors: string[];
  dependencies: string[];
  nextStep: string;
}

export interface TradeDocument {
  id: string;
  name: string;
  nameVi?: string;
  shortCode: string;
  category:
    | 'Commercial'
    | 'Transport'
    | 'Customs & Regulatory'
    | 'Financial & Insurance'
    | 'Green Compliance & Customs';
  categoryVi?: string;
  issuer: string;
  issuerVi?: string;
  purpose: string;
  purposeVi?: string;
  keyFields: { label: string; sampleValue: string; editable?: boolean; hint?: string }[];
  relatedProcesses: string[];
}

export interface DiscrepancyScenario {
  id: string;
  title: string;
  description: string;
  docA: { name: string; fields: Record<string, string> };
  docB: { name: string; fields: Record<string, string> };
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  xpReward: number;
}

export type ThemeMode = 'light' | 'dark' | 'system';
export type AppLanguage = 'vi' | 'en';

export interface RoleplayFreeTextRule {
  requiredKeywords: string[][];
  goodFeedbackVi: string;
  goodFeedbackEn: string;
  partialFeedbackVi: string;
  partialFeedbackEn: string;
  missingHintsVi: string[];
  missingHintsEn: string[];
}

export interface RoleplayOption {
  id: string;
  text: string;
  textVi?: string;
  quality: 'complete' | 'partial' | 'risky';
  missingItems?: string[];
  missingItemsVi?: string[];
  feedback: string;
  feedbackVi?: string;
  nextStepId?: string;
  xpDelta: number;
  relationshipDelta?: number;
}

export interface RoleplayStep {
  id: string;
  speaker: string;
  speakerRole: string;
  speakerRoleVi?: string;
  message: string;
  messageVi?: string;
  promptHint: string;
  promptHintVi?: string;
  allowFreeText?: boolean;
  freeTextPlaceholderVi?: string;
  freeTextPlaceholderEn?: string;
  freeTextRule?: RoleplayFreeTextRule;
  options: RoleplayOption[];
}

export interface RoleplayScenario {
  id: string;
  title: string;
  titleVi?: string;
  userRole: string;
  userRoleVi?: string;
  counterpartyRole: string;
  counterpartyRoleVi?: string;
  context: string;
  contextVi?: string;
  learningObjective: string;
  learningObjectiveVi?: string;
  initialStepId: string;
  steps: Record<string, RoleplayStep>;
}

export interface IncidentOption {
  id: string;
  label: string;
  labelVi?: string;
  description: string;
  descriptionVi?: string;
  costImpactUsd: number;
  timeImpactHours: number;
  riskImpact: 'Reduced' | 'Neutral' | 'Increased';
  relationshipImpact: 'Improved' | 'Neutral' | 'Strained';
  resultingStatus: ShipmentStatus;
  complianceImpact: string;
  complianceImpactVi?: string;
  customerImpact: string;
  customerImpactVi?: string;
  outcomeSummary: string;
  outcomeSummaryVi?: string;
  debriefNote: string;
  debriefNoteVi?: string;
  isOptimalTradeoff: boolean;
  xpReward: number;
}

export interface IncidentScenario {
  id: string;
  title: string;
  titleVi?: string;
  category: string;
  categoryVi?: string;
  buildingId: BuildingId;
  userRole: string;
  userRoleVi?: string;
  timeConstraint: string;
  timeConstraintVi?: string;
  shipmentDetails: string;
  shipmentDetailsVi?: string;
  background: string;
  backgroundVi?: string;
  problem: string;
  problemVi?: string;
  learningObjectives: string[];
  learningObjectivesVi?: string[];
  options: IncidentOption[];
}

export interface TradeMission {
  id: string;
  title: string;
  titleVi?: string;
  difficulty: 'Foundation' | 'Intermediate' | 'Advanced';
  description: string;
  descriptionVi?: string;
  learningFocus: string[];
  learningFocusVi?: string[];
  xpReward: number;
  skillFocus: SkillCategory;
  presetShipment: Omit<
    Shipment,
    'status' | 'currentSegmentIndex' | 'segmentProgress' | 'overallProgress'
  >;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
}

export interface LearningHistoryEntry {
  id: string;
  timestamp: string;
  category: SkillCategory;
  action: string;
  xpEarned: number;
}

export interface CoffeeMissionChoice {
  id: string;
  labelVi: string;
  labelEn: string;
  detailVi: string;
  detailEn: string;
  costDeltaUsd: number;
  timeDeltaDays: number;
  riskDelta: number; // -20..+30
  qualityScoreDelta: number; // -15..+10
  feedbackVi: string;
  feedbackEn: string;
  isOptimal?: boolean;
  incotermOverride?: IncotermCode;
  modeOverride?: TransportMode;
  containerOverride?: ContainerType;
}

export interface CoffeeMissionStep {
  stepNumber: number; // 1..15
  id: string;
  titleVi: string;
  titleEn: string;
  objectiveVi: string;
  objectiveEn: string;
  briefVi: string;
  briefEn: string;
  worldFocusBuilding: BuildingId;
  targetSegmentIndex?: number;
  actionType: 'review' | 'choice' | 'track' | 'complete';
  confirmLabelVi?: string;
  confirmLabelEn?: string;
  choices?: CoffeeMissionChoice[];
}

export type DistrictSide = 'export' | 'import';

export type CameraPresetId =
  | 'overview'
  | 'export'
  | 'import'
  | 'top'
  | 'port'
  | 'factory'
  | 'warehouse'
  | 'transport';

export type PlayerRoleId =
  | 'junior_coordinator'
  | 'export_officer'
  | 'import_officer'
  | 'freight_executive'
  | 'supply_planner'
  | 'warehouse_coordinator';

export type StakeholderContactId =
  | 'supervisor'
  | 'freight_forwarder'
  | 'buyer'
  | 'seller'
  | 'supplier'
  | 'carrier'
  | 'customs_broker'
  | 'warehouse'
  | 'bank'
  | 'insurance'
  | 'system';

export interface PlayerPerformanceMetrics {
  taskCompletion: number;
  docAccuracy: number;
  onTimeRate: number;
  costAwareness: number;
  riskManagement: number;
  communication: number;
}

export interface PlayerRoleDefinition {
  id: PlayerRoleId;
  jobTitle: string;
  jobTitleVi: string;
  company: string;
  department: string;
  departmentVi: string;
  supervisorName: string;
  supervisorTitle: string;
  supervisorTitleVi: string;
  experienceLevel: string;
  experienceLevelVi: string;
  careerTier: number; // 1..5
  nextCareerTitle: string;
  nextCareerTitleVi: string;
  responsibilities: string[];
  responsibilitiesVi: string[];
  focusContacts: StakeholderContactId[];
}

export interface StakeholderPersona {
  id: StakeholderContactId;
  name: string;
  avatarInitials: string;
  avatarTone: 'navy' | 'teal' | 'amber' | 'slate' | 'forest';
  jobTitle: string;
  jobTitleVi: string;
  company: string;
  roleCategory: string;
  roleCategoryVi: string;
  experienceYears: number;
  personality: string[];
  personalityVi: string[];
  communicationStyle: string;
  communicationStyleVi: string;
  goals: string[];
  goalsVi: string[];
  responsibilities: string[];
  responsibilitiesVi: string[];
  knownInfo: string[];
  knownInfoVi: string[];
  knowledgeLimits: string[];
  knowledgeLimitsVi: string[];
  relationshipKey: string;
  availability: 'online' | 'busy' | 'away';
  availabilityLabel: string;
  availabilityLabelVi: string;
  linkedBuildingId?: BuildingId;
}

export interface ChatAttachment {
  id: string;
  title: string;
  titleVi?: string;
  docType: 'PO' | 'Booking' | 'Invoice' | 'PackingList' | 'Phytosanitary' | 'SI' | 'BL' | 'LC' | 'Survey';
  shipmentId: string;
  fields: { label: string; value: string }[];
}

export type WorkplaceActionType =
  | 'confirm_booking'
  | 'verify_invoice'
  | 'prepare_si'
  | 'submit_vgm'
  | 'upload_phyto'
  | 'request_cargo_photos'
  | 'update_buyer_eta'
  | 'escalate_supervisor'
  | 'inspect_3d_node';

export interface WorkplaceResponseOption {
  id: string;
  label: string;
  labelVi: string;
  messageText: string;
  messageTextVi: string;
  quality: 'optimal' | 'acceptable' | 'risky';
  feedback: string;
  feedbackVi: string;
  conceptTag: string;
  conceptTagVi: string;
  relationshipDelta: number;
  metricDeltas?: Partial<PlayerPerformanceMetrics>;
  completesTaskId?: string;
  unlocksIntel?: string;
  unlocksIntelVi?: string;
  followUpReply: string;
  followUpReplyVi: string;
  followUpUrgency?: 'normal' | 'urgent';
  nextNodeId?: string;
  actionEffect?: {
    type: WorkplaceActionType;
    docId?: string;
    buildingId?: BuildingId;
  };
}

export interface FreeTextEvaluatorRule {
  requiredKeywords: string[][];
  minMatchesForOptimal: number;
  optimalFeedback: string;
  optimalFeedbackVi: string;
  partialFeedback: string;
  partialFeedbackVi: string;
  weakFeedback: string;
  weakFeedbackVi: string;
  missingHints: string[];
  missingHintsVi: string[];
  followUpOptimal: string;
  followUpOptimalVi: string;
  followUpPartial: string;
  followUpPartialVi: string;
  followUpWeak: string;
  followUpWeakVi: string;
  completesTaskId?: string;
  unlocksIntel?: string;
  unlocksIntelVi?: string;
}

export interface WorkplaceContextualAction {
  id: string;
  label: string;
  labelVi: string;
  actionType: WorkplaceActionType;
  docId?: string;
  buildingId?: BuildingId;
  completesTaskId?: string;
  confirmMessage: string;
  confirmMessageVi: string;
  npcReply: string;
  npcReplyVi: string;
  unlocksIntel?: string;
  unlocksIntelVi?: string;
}

export interface ConversationNode {
  id: string;
  contactId: StakeholderContactId;
  shipmentId: string;
  promptHint: string;
  promptHintVi: string;
  options: WorkplaceResponseOption[];
  allowFreeText: boolean;
  freeTextPlaceholder: string;
  freeTextPlaceholderVi: string;
  freeTextEvaluator: FreeTextEvaluatorRule;
  contextualActions?: WorkplaceContextualAction[];
}

export interface ChatMessage {
  id: string;
  contactId: StakeholderContactId;
  sender: 'npc' | 'player' | 'system';
  senderName: string;
  senderRole: string;
  timestamp: string;
  text: string;
  textVi?: string;
  shipmentId?: string;
  urgency?: 'normal' | 'urgent' | 'alert';
  attachment?: ChatAttachment;
  read: boolean;
  feedbackNote?: {
    quality: 'optimal' | 'acceptable' | 'risky';
    text: string;
    textVi?: string;
    conceptTag?: string;
    conceptTagVi?: string;
    missingItems?: string[];
  };
}

export interface DailyTask {
  id: string;
  title: string;
  titleVi: string;
  description: string;
  descriptionVi: string;
  shipmentId: string;
  contactId: StakeholderContactId;
  deadlineLabel: string;
  deadlineLabelVi: string;
  priority: 'high' | 'normal';
  completed: boolean;
}

export interface ShipmentDeadline {
  id: string;
  title: string;
  titleVi: string;
  dueLabel: string;
  dueLabelVi: string;
  shipmentId: string;
  ownerContactId: StakeholderContactId;
  urgency: 'normal' | 'approaching' | 'critical';
}


export interface CameraTelemetry {
  azimuthDeg: number;
  elevationDeg: number;
  distance: number;
  isInteracting: boolean;
  mode: 'orbit' | 'pan' | 'zoom' | null;
}

