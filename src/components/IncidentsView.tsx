import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  Handshake,
  MapPin,
  Package,
  ShieldAlert,
} from 'lucide-react';
import { INCIDENT_SCENARIOS } from '../data/gameplayData';
import { BUILDING_MAP } from '../data/worldBuildings';
import { getBuildingShort, useI18n } from '../i18n/translations';
import { useLogiStore } from '../store/useLogiStore';
import { IncidentOption } from '../types/logistics';

export const IncidentsView: React.FC = () => {
  const selectedIncidentId = useLogiStore((s) => s.selectedIncidentId);
  const openIncidentScenario = useLogiStore((s) => s.openIncidentScenario);
  const setActiveNav = useLogiStore((s) => s.setActiveNav);
  const selectBuilding = useLogiStore((s) => s.selectBuilding);
  const awardLearningProgress = useLogiStore((s) => s.awardLearningProgress);
  const applyIncidentDecision = useLogiStore((s) => s.applyIncidentDecision);
  const completedIds = useLogiStore((s) => s.completedIds);

  const { language, t, isVi } = useI18n();

  const [pickedByScenario, setPickedByScenario] = useState<
    Record<string, IncidentOption>
  >({});

  const activeIncident =
    INCIDENT_SCENARIOS.find((i) => i.id === selectedIncidentId) ??
    INCIDENT_SCENARIOS[0];

  const chosenOption = pickedByScenario[activeIncident.id];

  const handleChooseOption = (opt: IncidentOption) => {
    setPickedByScenario((prev) => ({ ...prev, [activeIncident.id]: opt }));
    applyIncidentDecision(activeIncident, opt);
    awardLearningProgress(
      `incident_${activeIncident.id}`,
      opt.xpReward,
      'Risk Management',
      `Incident "${isVi ? activeIncident.titleVi ?? activeIncident.title : activeIncident.title}": ${
        isVi ? opt.labelVi ?? opt.label : opt.label
      }`,
      opt.isOptimalTradeoff ? 'Crisis Supply Chain Solver' : undefined
    );
  };

  return (
    <div className="flex-1 overflow-y-auto lw-app p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="border-b border-[var(--border-subtle)] pb-4">
          <h1 className="text-2xl font-bold tracking-tight">{t.incidents.title}</h1>
          <p className="text-sm lw-muted mt-1">{t.incidents.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 10 Incident List */}
          <div className="lg:col-span-4 space-y-2 max-h-[680px] overflow-y-auto pr-1">
            <div className="text-xs font-bold uppercase tracking-wide lw-muted px-1 mb-1">
              {t.incidents.selectIncident}
            </div>
            {INCIDENT_SCENARIOS.map((inc) => {
              const isSel = inc.id === activeIncident.id;
              const isSolved = completedIds.includes(`incident_${inc.id}`);
              return (
                <button
                  key={inc.id}
                  onClick={() => openIncidentScenario(inc.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                    isSel
                      ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                      : 'lw-panel hover:border-[#168A8A]'
                  }`}
                >
                  <div
                    className={`flex items-center justify-between text-[11px] font-medium ${
                      isSel ? 'text-[#E99A43]' : 'text-[#168A8A] dark:text-[#4AD1D1]'
                    }`}
                  >
                    <span>{isVi ? inc.categoryVi ?? inc.category : inc.category}</span>
                    {isSolved && (
                      <span className="font-mono text-[#45A56A]">
                        {isVi ? 'Đã xử lý' : 'Resolved'}
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-bold mt-1 leading-snug">
                    {isVi ? inc.titleVi ?? inc.title : inc.title}
                  </div>
                  <div
                    className={`text-[11px] mt-1 ${
                      isSel ? 'text-white/75' : 'lw-muted'
                    }`}
                  >
                    {isVi ? inc.userRoleVi ?? inc.userRole : inc.userRole}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Incident Decision Workspace */}
          <div className="lg:col-span-8 lw-panel rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
              <div>
                <div className="text-xs font-semibold text-[#E99A43] flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>
                    {isVi ? activeIncident.categoryVi ?? activeIncident.category : activeIncident.category} ·{' '}
                    {isVi
                      ? activeIncident.timeConstraintVi ?? activeIncident.timeConstraint
                      : activeIncident.timeConstraint}
                  </span>
                </div>
                <h2 className="text-xl font-bold mt-1">
                  {isVi ? activeIncident.titleVi ?? activeIncident.title : activeIncident.title}
                </h2>
                <div className="text-xs font-mono lw-muted mt-1">
                  {isVi
                    ? activeIncident.shipmentDetailsVi ?? activeIncident.shipmentDetails
                    : activeIncident.shipmentDetails}
                </div>
              </div>

              <button
                onClick={() => {
                  setActiveNav('world');
                  selectBuilding(activeIncident.buildingId, true);
                }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg lw-surface border border-[var(--border-subtle)] text-xs font-medium hover:border-[#168A8A] whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5 text-[#168A8A]" />
                <span>
                  {getBuildingShort(
                    activeIncident.buildingId,
                    language,
                    BUILDING_MAP[activeIncident.buildingId].shortName
                  )}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl lw-surface border border-[var(--border-subtle)]">
                <h3 className="font-bold mb-1">{t.incidents.background}</h3>
                <p className="lw-muted leading-relaxed">
                  {isVi ? activeIncident.backgroundVi ?? activeIncident.background : activeIncident.background}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#E99A43]/14 border border-[#E99A43]/45">
                <h3 className="font-bold text-[#9E5B13] dark:text-[#F4B467] mb-1">
                  {t.incidents.problem}
                </h3>
                <p className="leading-relaxed">
                  {isVi ? activeIncident.problemVi ?? activeIncident.problem : activeIncident.problem}
                </p>
              </div>
            </div>

            {/* Blind Decision Options (decide BEFORE revealing outcome) */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold">{t.incidents.chooseAction}</h3>
              {activeIncident.options.map((opt) => {
                const isPicked = chosenOption?.id === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleChooseOption(opt)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      isPicked
                        ? opt.isOptimalTradeoff
                          ? 'bg-[#45A56A]/15 border-[#45A56A]'
                          : 'bg-[#E99A43]/15 border-[#E99A43]'
                        : 'lw-panel hover:border-[#168A8A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-bold">
                        {isVi ? opt.labelVi ?? opt.label : opt.label}
                      </span>
                      {isPicked && (
                        <span className="text-xs font-mono font-semibold text-[#168A8A] dark:text-[#4AD1D1]">
                          {isVi ? 'Đã chọn' : 'Selected'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs lw-muted mt-1">
                      {isVi ? opt.descriptionVi ?? opt.description : opt.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Post-Decision Consequences + Educational Debrief */}
            {chosenOption && (
              <div className="p-5 rounded-xl lw-surface border border-[var(--border-subtle)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <CheckCircle2
                      className={`w-4 h-4 ${
                        chosenOption.isOptimalTradeoff ? 'text-[#45A56A]' : 'text-[#E99A43]'
                      }`}
                    />
                    <span>{t.incidents.aftermathTitle}</span>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-md ${
                      chosenOption.isOptimalTradeoff
                        ? 'bg-[#45A56A]/18 text-[#45A56A]'
                        : 'bg-[#E99A43]/20 text-[#9E5B13] dark:text-[#F4B467]'
                    }`}
                  >
                    {chosenOption.isOptimalTradeoff
                      ? t.incidents.optimalBadge
                      : t.incidents.suboptimalBadge}{' '}
                    · +{chosenOption.xpReward} XP
                  </span>
                </div>

                <p className="text-xs leading-relaxed">
                  {isVi
                    ? chosenOption.outcomeSummaryVi ?? chosenOption.outcomeSummary
                    : chosenOption.outcomeSummary}
                </p>

                {/* 5-Dimension Consequence Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-lg lw-panel">
                    <div className="flex items-center gap-1 text-[10px] lw-muted">
                      <DollarSign className="w-3 h-3" />
                      <span>{t.incidents.costImpact}</span>
                    </div>
                    <div className="font-mono font-bold mt-1 tabular-nums">
                      +${chosenOption.costImpactUsd.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg lw-panel">
                    <div className="flex items-center gap-1 text-[10px] lw-muted">
                      <Clock className="w-3 h-3" />
                      <span>{t.incidents.timeImpact}</span>
                    </div>
                    <div className="font-mono font-bold mt-1 tabular-nums">
                      +{chosenOption.timeImpactHours}h
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg lw-panel">
                    <div className="flex items-center gap-1 text-[10px] lw-muted">
                      <ShieldAlert className="w-3 h-3" />
                      <span>{t.incidents.riskImpact}</span>
                    </div>
                    <div className="font-bold mt-1">{chosenOption.riskImpact}</div>
                  </div>
                  <div className="p-2.5 rounded-lg lw-panel">
                    <div className="flex items-center gap-1 text-[10px] lw-muted">
                      <Package className="w-3 h-3" />
                      <span>{t.incidents.resultingStatus}</span>
                    </div>
                    <div className="font-bold mt-1 truncate">
                      {t.statuses[chosenOption.resultingStatus] ?? chosenOption.resultingStatus}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg lw-panel">
                    <div className="flex items-center gap-1 text-[10px] lw-muted">
                      <Handshake className="w-3 h-3" />
                      <span>{t.incidents.relationImpact}</span>
                    </div>
                    <div className="font-bold mt-1">{chosenOption.relationshipImpact}</div>
                  </div>
                </div>

                {/* Concise Educational Debrief */}
                <div className="p-3.5 rounded-lg bg-[#168A8A]/10 border border-[#168A8A]/35 text-xs space-y-1">
                  <div className="font-bold text-[#168A8A] dark:text-[#4AD1D1]">
                    {t.incidents.debriefTitle}
                  </div>
                  <p className="leading-relaxed">
                    {isVi
                      ? chosenOption.debriefNoteVi ?? chosenOption.debriefNote
                      : chosenOption.debriefNote}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)] text-xs lw-muted">
                  <div>
                    <strong>{t.incidents.complianceNote}:</strong>{' '}
                    {isVi
                      ? chosenOption.complianceImpactVi ?? chosenOption.complianceImpact
                      : chosenOption.complianceImpact}
                  </div>
                  <button
                    onClick={() => setActiveNav('world')}
                    className="px-3.5 py-2 rounded-lg bg-[#17232E] dark:bg-[#168A8A] text-white font-semibold"
                  >
                    {t.incidents.jumpToWorld} →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
