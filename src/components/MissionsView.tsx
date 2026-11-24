import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Compass,
  DollarSign,
  Eye,
  FileCheck2,
  Package,
  PackagePlus,
  Play,
  RotateCcw,
  ShieldAlert,
  Ship,
  Sparkles,
  Truck,
} from 'lucide-react';
import { COFFEE_MISSION_STEPS, COFFEE_PO_DETAILS } from '../data/coffeeMissionData';
import { TRADE_MISSIONS } from '../data/gameplayData';
import { INCOTERM_CODES } from '../data/incotermsData';
import { BUILDING_MAP } from '../data/worldBuildings';
import { getBuildingName, getBuildingShort, useI18n } from '../i18n/translations';
import { useLogiStore } from '../store/useLogiStore';
import {
  BuildingId,
  ContainerType,
  DistrictSide,
  IncotermCode,
  TransportMode,
} from '../types/logistics';

const CONTAINER_TYPES: ContainerType[] = [
  "20' GP",
  "40' GP",
  "40' HC",
  'Reefer',
  'Open Top',
  'Flat Rack',
  'Tank Container',
];

export const MissionsView: React.FC = () => {
  const shipments = useLogiStore((s) => s.shipments);
  const activeShipmentId = useLogiStore((s) => s.activeShipmentId);
  const launchMission = useLogiStore((s) => s.launchMission);
  const createCustomShipment = useLogiStore((s) => s.createCustomShipment);
  const selectShipment = useLogiStore((s) => s.selectShipment);
  const setActiveNav = useLogiStore((s) => s.setActiveNav);
  const selectBuilding = useLogiStore((s) => s.selectBuilding);
  const awardLearningProgress = useLogiStore((s) => s.awardLearningProgress);

  const coffeeMission = useLogiStore((s) => s.coffeeMission);
  const startCoffeeMission = useLogiStore((s) => s.startCoffeeMission);
  const completeCoffeeActionStep = useLogiStore((s) => s.completeCoffeeActionStep);
  const submitCoffeeChoice = useLogiStore((s) => s.submitCoffeeChoice);
  const advanceCoffeeStep = useLogiStore((s) => s.advanceCoffeeStep);
  const resetCoffeeMission = useLogiStore((s) => s.resetCoffeeMission);

  const { language, t, isVi } = useI18n();

  const [cargo, setCargo] = useState('Precision Medical Sensors');
  const [quantity, setQuantity] = useState('600 Cartons (12 Pallets)');
  const [weightKg, setWeightKg] = useState(9200);
  const [volumeCbm, setVolumeCbm] = useState(38.5);
  const [containerType, setContainerType] = useState<ContainerType>("40' GP");
  const [incoterm, setIncoterm] = useState<IncotermCode>('FCA');
  const [transportMode, setTransportMode] = useState<TransportMode>('sea');
  const [direction, setDirection] = useState<DistrictSide>('export');
  const [origin, setOrigin] = useState<BuildingId>('factory');
  const [destination, setDestination] = useState<BuildingId>('retail');

  const coffeeShipment = shipments.find((s) => s.id === 'SHP-2026-104');
  const activeStep = COFFEE_MISSION_STEPS[coffeeMission.currentStepIndex];

  const handleLaunchMission = (missionId: string, title: string, xp: number, skill: any) => {
    awardLearningProgress(
      `mission_start_${missionId}`,
      Math.round(xp * 0.4),
      skill,
      `Launched ${title}`
    );
    launchMission(missionId);
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    awardLearningProgress(
      `custom_shp_${Date.now()}`,
      80,
      'Supply Chain Planning',
      `Created custom ${transportMode.toUpperCase()} shipment under ${incoterm}`
    );
    createCustomShipment({
      title: `${cargo} (${incoterm})`,
      cargo,
      quantity,
      weightKg,
      volumeCbm,
      containerType,
      incoterm,
      transportMode,
      direction,
      origin,
      destination,
    });
  };

  const grade =
    coffeeMission.decisionQuality >= 90
      ? 'A+'
      : coffeeMission.decisionQuality >= 75
      ? 'A'
      : coffeeMission.decisionQuality >= 60
      ? 'B'
      : 'C';

  return (
    <div className="flex-1 overflow-y-auto lw-app p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="border-b border-[var(--border-subtle)] pb-4">
          <h1 className="text-2xl font-bold tracking-tight">{t.missions.title}</h1>
          <p className="text-sm lw-muted mt-1">{t.missions.subtitle}</p>
        </div>

        {/* MISSION 01: INTERACTIVE 15-STEP EXPORT SIMULATION */}
        <section className="lw-panel rounded-2xl overflow-hidden shadow-sm">
          {/* Mission Top Banner */}
          <div className="px-6 py-5 bg-[#17232E] text-white flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-mono font-semibold tracking-wider text-[#E99A43] uppercase">
                {t.missions.featuredBadge}
              </span>
              <h2 className="text-xl font-bold mt-1">{t.missions.featuredTitle}</h2>
              <p className="text-xs text-[#A9B7C2] mt-1 max-w-3xl">
                {t.missions.featuredDesc}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {coffeeMission.phase !== 'briefing' && (
                <button
                  onClick={() => {
                    selectShipment('SHP-2026-104');
                    setActiveNav('world');
                    if (activeStep) selectBuilding(activeStep.worldFocusBuilding, true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#168A8A] text-white text-xs font-semibold hover:opacity-90"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{t.missions.viewInWorldBtn}</span>
                </button>
              )}
              {coffeeMission.phase !== 'briefing' && (
                <button
                  onClick={resetCoffeeMission}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 text-white text-xs font-medium hover:bg-white/20"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.missions.resetMission}</span>
                </button>
              )}
            </div>
          </div>

          {/* Live 4-Metric Scoreboard */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 p-4 lw-surface border-b border-[var(--border-subtle)]">
            <div className="p-3 rounded-xl lw-panel">
              <div className="flex items-center gap-1.5 text-[11px] lw-muted">
                <DollarSign className="w-3.5 h-3.5 text-[#168A8A]" />
                <span>{t.missions.scoreCost}</span>
              </div>
              <div className="text-lg font-mono font-bold mt-1 tabular-nums">
                ${coffeeMission.scoreCostUsd.toLocaleString()}
              </div>
            </div>
            <div className="p-3 rounded-xl lw-panel">
              <div className="flex items-center gap-1.5 text-[11px] lw-muted">
                <Clock className="w-3.5 h-3.5 text-[#E99A43]" />
                <span>{t.missions.scoreTime}</span>
              </div>
              <div className="text-lg font-mono font-bold mt-1 tabular-nums">
                {coffeeMission.scoreTimeDays} {t.world.daysUnit}
              </div>
            </div>
            <div className="p-3 rounded-xl lw-panel">
              <div className="flex items-center gap-1.5 text-[11px] lw-muted">
                <ShieldAlert className="w-3.5 h-3.5 text-[#D9534D]" />
                <span>{t.missions.scoreRisk}</span>
              </div>
              <div className="text-lg font-mono font-bold mt-1 tabular-nums">
                {coffeeMission.scoreRisk}/100
              </div>
            </div>
            <div className="p-3 rounded-xl lw-panel">
              <div className="flex items-center gap-1.5 text-[11px] lw-muted">
                <Sparkles className="w-3.5 h-3.5 text-[#45A56A]" />
                <span>{t.missions.scoreQuality}</span>
              </div>
              <div className="text-lg font-mono font-bold mt-1 tabular-nums">
                {coffeeMission.decisionQuality}%
              </div>
            </div>
          </div>

          {/* BRIEFING PHASE */}
          {coffeeMission.phase === 'briefing' && (
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-4 rounded-xl lw-surface border border-[var(--border-subtle)] space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <FileCheck2 className="w-4 h-4 text-[#168A8A]" />
                    <span>{t.missions.poCardTitle}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <span className="lw-muted block">{isVi ? 'Người bán (Seller)' : 'Seller'}</span>
                      <span className="font-semibold">
                        {isVi ? COFFEE_PO_DETAILS.sellerVi : COFFEE_PO_DETAILS.sellerEn}
                      </span>
                    </div>
                    <div>
                      <span className="lw-muted block">{isVi ? 'Người mua (Buyer)' : 'Buyer'}</span>
                      <span className="font-semibold">
                        {isVi ? COFFEE_PO_DETAILS.buyerVi : COFFEE_PO_DETAILS.buyerEn}
                      </span>
                    </div>
                    <div>
                      <span className="lw-muted block">{isVi ? 'Trị giá Đơn hàng' : 'PO Value'}</span>
                      <span className="font-mono font-semibold">
                        ${COFFEE_PO_DETAILS.cargoValueUsd.toLocaleString()} USD
                      </span>
                    </div>
                    <div>
                      <span className="lw-muted block">{isVi ? 'Thanh toán' : 'Payment'}</span>
                      <span className="font-semibold">{COFFEE_PO_DETAILS.paymentTerm}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl lw-surface border border-[var(--border-subtle)] space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <Package className="w-4 h-4 text-[#E99A43]" />
                    <span>{t.missions.cargoCardTitle}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="col-span-2">
                      <span className="lw-muted block">{isVi ? 'Mặt hàng & Mã HS' : 'Commodity & HS Code'}</span>
                      <span className="font-semibold">
                        {isVi ? COFFEE_PO_DETAILS.commodityVi : COFFEE_PO_DETAILS.commodityEn}
                      </span>
                    </div>
                    <div>
                      <span className="lw-muted block">{isVi ? 'Trọng lượng cả bì' : 'Gross Weight'}</span>
                      <span className="font-mono font-semibold">
                        {COFFEE_PO_DETAILS.grossWeightKg.toLocaleString()} kg
                      </span>
                    </div>
                    <div>
                      <span className="lw-muted block">{isVi ? 'Thể tích & Quy cách' : 'Volume & Packing'}</span>
                      <span className="font-mono font-semibold">
                        {COFFEE_PO_DETAILS.volumeCbm} CBM · 300 bags
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="text-xs lw-muted">
                  {isVi
                    ? '15 bước thực hành trực tiếp: Từ kiểm tra PO, chọn Incoterms, phương thức vận tải, container đến thông quan, theo dõi tàu và xử lý sự cố.'
                    : '15 hands-on steps: PO review, Incoterm & mode selection, container sizing, forwarder booking, export customs, tracking, and live disruption recovery.'}
                </div>
                <button
                  onClick={startCoffeeMission}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#168A8A] text-white text-sm font-bold hover:opacity-90 transition-opacity shadow-sm"
                >
                  <Play className="w-4 h-4" />
                  <span>{t.missions.startMission}</span>
                </button>
              </div>
            </div>
          )}

          {/* ACTIVE 15-STEP WORKSPACE */}
          {coffeeMission.phase === 'active' && activeStep && (
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left 15-Step Objective Checklist */}
              <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] p-4 lw-surface max-h-[540px] overflow-y-auto">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wide lw-muted">
                    {t.missions.objectivesTitle}
                  </h3>
                  <span className="text-xs font-mono font-semibold text-[#168A8A]">
                    {coffeeMission.completedStepIndices.length}/15
                  </span>
                </div>
                <div className="space-y-1.5">
                  {COFFEE_MISSION_STEPS.map((st, idx) => {
                    const isDone = coffeeMission.completedStepIndices.includes(idx);
                    const isCurrent = idx === coffeeMission.currentStepIndex;
                    return (
                      <div
                        key={st.id}
                        className={`flex items-center gap-2.5 p-2 rounded-lg text-xs border transition-colors ${
                          isCurrent
                            ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                            : isDone
                            ? 'bg-[#45A56A]/12 border-[#45A56A]/30'
                            : 'lw-panel border-transparent opacity-75'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#45A56A] shrink-0" />
                        ) : (
                          <span className="w-4 h-4 rounded-full border border-current text-[10px] font-mono flex items-center justify-center shrink-0">
                            {st.stepNumber}
                          </span>
                        )}
                        <span className="truncate font-medium">
                          {isVi ? st.titleVi : st.titleEn}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Active Step Decision Console */}
              <div className="lg:col-span-8 p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono font-semibold text-[#168A8A] dark:text-[#4AD1D1]">
                      {t.missions.stepOf} {activeStep.stepNumber}/15 ·{' '}
                      {getBuildingName(
                        activeStep.worldFocusBuilding,
                        language,
                        BUILDING_MAP[activeStep.worldFocusBuilding].name
                      )}
                    </span>
                    {coffeeShipment && (
                      <span className="text-xs font-mono px-2 py-0.5 rounded lw-surface border border-[var(--border-subtle)]">
                        {coffeeShipment.incoterm} · {coffeeShipment.transportMode.toUpperCase()} ·{' '}
                        {coffeeShipment.containerType}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-bold">
                      {isVi ? activeStep.titleVi : activeStep.titleEn}
                    </h3>
                    <p className="text-xs font-semibold text-[#168A8A] dark:text-[#4AD1D1] mt-1">
                      {isVi ? activeStep.objectiveVi : activeStep.objectiveEn}
                    </p>
                    <p className="text-sm lw-muted mt-2 leading-relaxed">
                      {isVi ? activeStep.briefVi : activeStep.briefEn}
                    </p>
                  </div>

                  {/* Action Inputs */}
                  {activeStep.actionType === 'choice' && activeStep.choices && (
                    <div className="space-y-2.5 pt-2">
                      {activeStep.choices.map((ch) => {
                        const pickedId = coffeeMission.choices[activeStep.id];
                        const isPicked = pickedId === ch.id;
                        return (
                          <button
                            key={ch.id}
                            disabled={Boolean(pickedId)}
                            onClick={() => submitCoffeeChoice(activeStep.id, ch)}
                            className={`w-full text-left p-4 rounded-xl border transition-colors ${
                              isPicked
                                ? ch.isOptimal
                                  ? 'bg-[#45A56A]/14 border-[#45A56A]'
                                  : 'bg-[#E99A43]/16 border-[#E99A43]'
                                : pickedId
                                ? 'lw-surface opacity-60'
                                : 'lw-panel hover:border-[#168A8A]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold">
                                {isVi ? ch.labelVi : ch.labelEn}
                              </span>
                              {isPicked && (
                                <span className="text-xs font-mono font-semibold text-[#168A8A] dark:text-[#4AD1D1]">
                                  {isVi ? 'Đã chọn' : 'Selected'}
                                </span>
                              )}
                            </div>
                            <p className="text-xs lw-muted mt-1">
                              {isVi ? ch.detailVi : ch.detailEn}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {activeStep.actionType !== 'choice' && !coffeeMission.stepAnswered && (
                    <div className="pt-2">
                      <button
                        onClick={completeCoffeeActionStep}
                        className="px-5 py-3 rounded-xl bg-[#168A8A] text-white text-sm font-bold hover:opacity-90 transition-opacity"
                      >
                        {isVi ? activeStep.confirmLabelVi : activeStep.confirmLabelEn}
                      </button>
                    </div>
                  )}

                  {/* Feedback Box */}
                  {coffeeMission.stepAnswered && (
                    <div className="p-4 rounded-xl bg-[#168A8A]/10 border border-[#168A8A]/40 space-y-2">
                      <div className="text-xs font-bold text-[#168A8A] dark:text-[#4AD1D1]">
                        {t.missions.feedbackTitle}
                      </div>
                      <p className="text-xs leading-relaxed">
                        {isVi ? coffeeMission.lastFeedbackVi : coffeeMission.lastFeedbackEn}
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer Next Step */}
                <div className="flex items-center justify-between pt-4 border-t border-[var(--border-subtle)]">
                  <div className="w-44 h-2 rounded-full lw-surface overflow-hidden">
                    <div
                      className="h-full bg-[#168A8A] transition-all"
                      style={{
                        width: `${Math.round(
                          (coffeeMission.completedStepIndices.length / 15) * 100
                        )}%`,
                      }}
                    />
                  </div>
                  {coffeeMission.stepAnswered &&
                    coffeeMission.currentStepIndex < COFFEE_MISSION_STEPS.length - 1 && (
                      <button
                        onClick={advanceCoffeeStep}
                        className="px-5 py-2.5 rounded-xl bg-[#17232E] dark:bg-[#168A8A] text-white text-xs font-bold hover:opacity-90"
                      >
                        {t.missions.nextStepBtn} →
                      </button>
                    )}
                </div>
              </div>
            </div>
          )}

          {/* COMPLETION PHASE */}
          {coffeeMission.phase === 'completed' && (
            <div className="p-8 text-center space-y-5">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#45A56A]/18 text-[#45A56A] flex items-center justify-center">
                <Award className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold">{t.missions.completionTitle}</h3>
                <p className="text-sm lw-muted mt-1 max-w-xl mx-auto">
                  {t.missions.completionSubtitle}
                </p>
              </div>
              <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-[#17232E] text-white">
                <span className="text-xs uppercase tracking-wider text-[#A9B7C2]">
                  {t.missions.gradeLabel}
                </span>
                <span className="text-2xl font-mono font-bold text-[#E99A43]">{grade}</span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    selectShipment('SHP-2026-104');
                    setActiveNav('world');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#168A8A] text-white text-xs font-bold"
                >
                  {t.missions.viewInWorldBtn}
                </button>
                <button
                  onClick={resetCoffeeMission}
                  className="px-5 py-2.5 rounded-xl lw-surface border border-[var(--border-subtle)] text-xs font-semibold"
                >
                  {t.missions.resetMission}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Other Trade Corridors */}
        <section className="space-y-4">
          <h2 className="text-base font-bold">{t.missions.otherMissions}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {TRADE_MISSIONS.map((m) => (
              <div
                key={m.id}
                className="lw-panel rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="text-xs font-mono font-semibold text-[#168A8A] dark:text-[#4AD1D1]">
                    {m.difficulty} · {m.presetShipment.incoterm} · +{m.xpReward} XP
                  </div>
                  <h3 className="text-base font-bold leading-snug">
                    {isVi ? m.titleVi ?? m.title : m.title}
                  </h3>
                  <p className="text-xs lw-muted leading-relaxed">
                    {isVi ? m.descriptionVi ?? m.description : m.description}
                  </p>
                  <ul className="pt-2 border-t border-[var(--border-subtle)] text-xs lw-muted space-y-1">
                    {(isVi ? m.learningFocusVi ?? m.learningFocus : m.learningFocus).map((lf) => (
                      <li key={lf}>• {lf}</li>
                    ))}
                  </ul>
                </div>
                <button
                  onClick={() =>
                    handleLaunchMission(
                      m.id,
                      isVi ? m.titleVi ?? m.title : m.title,
                      m.xpReward,
                      m.skillFocus
                    )
                  }
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#17232E] dark:bg-[#168A8A] text-white text-xs font-semibold hover:opacity-90"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{t.missions.launchPreset}</span>
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Custom Shipment Builder + Active Shipments List */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleCreateCustom}
            className="lg:col-span-6 lw-panel rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2 pb-3 border-b border-[var(--border-subtle)]">
              <PackagePlus className="w-5 h-5 text-[#168A8A]" />
              <h2 className="text-base font-bold">{t.missions.customBuilder}</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1 sm:col-span-2">
                <span className="font-medium lw-muted">{isVi ? 'Tên hàng hóa' : 'Cargo Description'}</span>
                <input
                  required
                  value={cargo}
                  onChange={(e) => setCargo(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg lw-input focus:outline-none focus:border-[#168A8A]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-medium lw-muted">{isVi ? 'Số lượng / Kiện' : 'Quantity'}</span>
                <input
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg lw-input focus:outline-none focus:border-[#168A8A]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-medium lw-muted">{t.world.containerLabel}</span>
                <select
                  value={containerType}
                  onChange={(e) => setContainerType(e.target.value as ContainerType)}
                  className="w-full px-3 py-2 rounded-lg lw-input focus:outline-none focus:border-[#168A8A]"
                >
                  {CONTAINER_TYPES.map((ct) => (
                    <option key={ct} value={ct}>
                      {ct}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-medium lw-muted">{isVi ? 'Trọng lượng (kg)' : 'Gross Weight (kg)'}</span>
                <input
                  type="number"
                  min={50}
                  max={30000}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg lw-input font-mono focus:outline-none focus:border-[#168A8A]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-medium lw-muted">{isVi ? 'Thể tích (CBM)' : 'Volume (CBM)'}</span>
                <input
                  type="number"
                  step="0.5"
                  min={1}
                  max={76}
                  value={volumeCbm}
                  onChange={(e) => setVolumeCbm(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg lw-input font-mono focus:outline-none focus:border-[#168A8A]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-medium lw-muted">Incoterm 2020</span>
                <select
                  value={incoterm}
                  onChange={(e) => setIncoterm(e.target.value as IncotermCode)}
                  className="w-full px-3 py-2 rounded-lg lw-input font-mono font-semibold focus:outline-none focus:border-[#168A8A]"
                >
                  {INCOTERM_CODES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-medium lw-muted">{isVi ? 'Phương thức Vận tải' : 'Transport Mode'}</span>
                <select
                  value={transportMode}
                  onChange={(e) => setTransportMode(e.target.value as TransportMode)}
                  className="w-full px-3 py-2 rounded-lg lw-input focus:outline-none focus:border-[#168A8A]"
                >
                  <option value="sea">{isVi ? 'Đường biển (Ocean Ship)' : 'Ocean Container Ship'}</option>
                  <option value="air">{isVi ? 'Hàng không (Air Cargo)' : 'Dedicated Air Freight'}</option>
                  <option value="rail">{isVi ? 'Đường sắt + Biển (Rail)' : 'Intermodal Rail + Sea'}</option>
                  <option value="road">{isVi ? 'Đường bộ (Road Truck)' : 'Direct Road Haulage'}</option>
                </select>
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-medium lw-muted">{isVi ? 'Chiều Tuyến Vận chuyển' : 'Corridor Direction'}</span>
                <select
                  value={direction}
                  onChange={(e) => setDirection(e.target.value as DistrictSide)}
                  className="w-full px-3 py-2 rounded-lg lw-input focus:outline-none focus:border-[#168A8A]"
                >
                  <option value="export">
                    {isVi
                      ? 'Xuất khẩu: Khu Xuất khẩu → Hải trình quốc tế → Khu Nhập khẩu'
                      : 'Export: Export District → Ocean/Air Route → Import District'}
                  </option>
                  <option value="import">
                    {isVi
                      ? 'Nhập khẩu: Khu Nhập khẩu → Hải trình quốc tế → Khu Xuất khẩu'
                      : 'Import: Import District → Ocean/Air Route → Export District'}
                  </option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-medium lw-muted">{isVi ? 'Điểm xuất phát' : 'Origin Facility'}</span>
                <select
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value as BuildingId)}
                  className="w-full px-3 py-2 rounded-lg lw-input focus:outline-none focus:border-[#168A8A]"
                >
                  <option value="supplier">{getBuildingShort('supplier', language, 'Supplier')}</option>
                  <option value="factory">{getBuildingShort('factory', language, 'Factory')}</option>
                  <option value="warehouse">{getBuildingShort('warehouse', language, 'Warehouse')}</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-medium lw-muted">{isVi ? 'Đích đến' : 'Destination'}</span>
                <select
                  value={destination}
                  onChange={(e) => setDestination(e.target.value as BuildingId)}
                  className="w-full px-3 py-2 rounded-lg lw-input focus:outline-none focus:border-[#168A8A]"
                >
                  <option value="importer">{getBuildingShort('importer', language, 'Importer')}</option>
                  <option value="fulfillment">{getBuildingShort('fulfillment', language, 'Fulfillment')}</option>
                  <option value="retail">{getBuildingShort('retail', language, 'Retail')}</option>
                </select>
              </label>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#168A8A] text-white text-xs font-semibold hover:opacity-90"
            >
              <Compass className="w-4 h-4" />
              <span>{t.missions.createAndRun}</span>
            </button>
          </form>

          {/* Active Shipments Registry */}
          <div className="lg:col-span-6 lw-panel rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <Ship className="w-5 h-5 text-[#168A8A]" />
                <h2 className="text-base font-bold">
                  {t.world.activeCargo} ({shipments.length})
                </h2>
              </div>
            </div>

            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {shipments.map((s) => {
                const isActive = s.id === activeShipmentId;
                return (
                  <div
                    key={s.id}
                    className={`p-4 rounded-xl border transition-colors ${
                      isActive
                        ? 'bg-[#168A8A]/10 border-[#168A8A]'
                        : 'lw-surface border-[var(--border-subtle)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-mono text-[#168A8A] dark:text-[#4AD1D1]">
                          {s.id} · {s.incoterm} · {s.containerType} · {t.statuses[s.status] ?? s.status}
                        </div>
                        <div className="text-sm font-bold mt-0.5">{s.title}</div>
                      </div>
                      <button
                        onClick={() => {
                          selectShipment(s.id);
                          setActiveNav('world');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#17232E] dark:bg-[#168A8A] text-white text-xs font-medium whitespace-nowrap shrink-0"
                      >
                        {isVi ? 'Xem 3D' : 'Track 3D'}
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs lw-muted">
                      <span className="flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5" />
                        {getBuildingShort(s.origin, language, BUILDING_MAP[s.origin].shortName)} →{' '}
                        {getBuildingShort(s.destination, language, BUILDING_MAP[s.destination].shortName)}
                      </span>
                      <span className="font-mono tabular-nums">
                        {s.weightKg.toLocaleString()} kg / {s.volumeCbm} CBM
                      </span>
                      <span className="font-mono tabular-nums">
                        ${s.estimatedCostUsd.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
