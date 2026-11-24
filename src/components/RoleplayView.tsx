import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  RotateCcw,
  Send,
  UserCheck,
} from 'lucide-react';
import { ROLEPLAY_SCENARIOS } from '../data/gameplayData';
import { useI18n } from '../i18n/translations';
import { useLogiStore } from '../store/useLogiStore';
import { RoleplayOption } from '../types/logistics';

interface ChatTurn {
  id: string;
  sender: 'counterparty' | 'user' | 'feedback';
  author: string;
  text: string;
  quality?: RoleplayOption['quality'];
  missingItems?: string[];
}

export const RoleplayView: React.FC = () => {
  const awardLearningProgress = useLogiStore((s) => s.awardLearningProgress);
  const stakeholderRelationships = useLogiStore((s) => s.stakeholderRelationships);
  const adjustStakeholderRelationship = useLogiStore(
    (s) => s.adjustStakeholderRelationship
  );
  const { t, isVi } = useI18n();

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [customReply, setCustomReply] = useState('');
  const scenario = ROLEPLAY_SCENARIOS[scenarioIdx];

  const [currentStepId, setCurrentStepId] = useState<string>(scenario.initialStepId);
  const firstStep = scenario.steps[scenario.initialStepId];
  const [history, setHistory] = useState<ChatTurn[]>([
    {
      id: 'init-msg',
      sender: 'counterparty',
      author: `${firstStep.speaker} (${
        isVi ? firstStep.speakerRoleVi ?? firstStep.speakerRole : firstStep.speakerRole
      })`,
      text: isVi ? firstStep.messageVi ?? firstStep.message : firstStep.message,
    },
  ]);
  const [finished, setFinished] = useState(false);

  const loadScenario = (idx: number) => {
    const target = ROLEPLAY_SCENARIOS[idx];
    const first = target.steps[target.initialStepId];
    setScenarioIdx(idx);
    setCurrentStepId(target.initialStepId);
    setFinished(false);
    setCustomReply('');
    setHistory([
      {
        id: `init-${target.id}`,
        sender: 'counterparty',
        author: `${first.speaker} (${
          isVi ? first.speakerRoleVi ?? first.speakerRole : first.speakerRole
        })`,
        text: isVi ? first.messageVi ?? first.message : first.message,
      },
    ]);
  };

  const currentStep = scenario.steps[currentStepId];
  const trustScore = stakeholderRelationships[scenario.counterpartyRole] ?? 75;

  const handleSelectOption = (opt: RoleplayOption) => {
    const replyText = isVi ? opt.textVi ?? opt.text : opt.text;
    const fbText = isVi ? opt.feedbackVi ?? opt.feedback : opt.feedback;
    const missing = isVi ? opt.missingItemsVi ?? opt.missingItems : opt.missingItems;

    const newTurns: ChatTurn[] = [
      {
        id: `u-${Date.now()}`,
        sender: 'user',
        author: isVi
          ? `Bạn (${scenario.userRoleVi ?? scenario.userRole})`
          : `You (${scenario.userRole})`,
        text: replyText,
      },
      {
        id: `fb-${Date.now()}`,
        sender: 'feedback',
        author: t.roleplay.qualityLabels[opt.quality],
        text: fbText,
        quality: opt.quality,
        missingItems: missing,
      },
    ];

    if (typeof opt.relationshipDelta === 'number') {
      adjustStakeholderRelationship(scenario.counterpartyRole, opt.relationshipDelta);
    }

    if (opt.quality === 'complete') {
      awardLearningProgress(
        `rp_${scenario.id}_${currentStepId}`,
        opt.xpDelta,
        'Documentation',
        `Roleplay (${scenario.counterpartyRole}): ${scenario.title}`
      );
    }

    if (opt.nextStepId && scenario.steps[opt.nextStepId]) {
      const nextStep = scenario.steps[opt.nextStepId];
      newTurns.push({
        id: `cp-${Date.now()}`,
        sender: 'counterparty',
        author: `${nextStep.speaker} (${
          isVi ? nextStep.speakerRoleVi ?? nextStep.speakerRole : nextStep.speakerRole
        })`,
        text: isVi ? nextStep.messageVi ?? nextStep.message : nextStep.message,
      });
      setCurrentStepId(opt.nextStepId);
    } else {
      setFinished(true);
    }

    setHistory((prev) => [...prev, ...newTurns]);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customReply.trim();
    if (!trimmed || !currentStep.freeTextRule) return;

    const lower = trimmed.toLowerCase();
    const rule = currentStep.freeTextRule;
    const matchedGroups = rule.requiredKeywords.map((group) =>
      group.some((kw) => lower.includes(kw.toLowerCase()))
    );
    const hitCount = matchedGroups.filter(Boolean).length;
    const total = rule.requiredKeywords.length;

    const quality: RoleplayOption['quality'] =
      hitCount >= total ? 'complete' : hitCount >= Math.max(1, total - 1) ? 'partial' : 'risky';

    const missingHints = (isVi ? rule.missingHintsVi : rule.missingHintsEn).filter(
      (_, idx) => !matchedGroups[idx]
    );

    const fbText =
      quality === 'complete'
        ? isVi
          ? rule.goodFeedbackVi
          : rule.goodFeedbackEn
        : isVi
        ? rule.partialFeedbackVi
        : rule.partialFeedbackEn;

    adjustStakeholderRelationship(
      scenario.counterpartyRole,
      quality === 'complete' ? 8 : quality === 'partial' ? 2 : -5
    );

    if (quality === 'complete') {
      awardLearningProgress(
        `rp_free_${scenario.id}_${currentStepId}`,
        75,
        'Documentation',
        `Custom roleplay response approved by ${scenario.counterpartyRole}`
      );
    }

    setHistory((prev) => [
      ...prev,
      {
        id: `u-free-${Date.now()}`,
        sender: 'user',
        author: isVi
          ? `Bạn (${scenario.userRoleVi ?? scenario.userRole})`
          : `You (${scenario.userRole})`,
        text: trimmed,
      },
      {
        id: `fb-free-${Date.now()}`,
        sender: 'feedback',
        author: t.roleplay.qualityLabels[quality],
        text: fbText,
        quality,
        missingItems: missingHints,
      },
    ]);
    setCustomReply('');
    if (quality === 'complete') {
      setFinished(true);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto lw-app p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t.roleplay.title}</h1>
            <p className="text-sm lw-muted mt-1">{t.roleplay.subtitle}</p>
          </div>
          <div className="px-3.5 py-2 rounded-xl lw-panel text-xs flex items-center gap-2">
            <span className="lw-muted">{t.roleplay.trustScore}:</span>
            <span className="font-mono font-bold text-[#168A8A] dark:text-[#4AD1D1]">
              {trustScore}/100
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 10 Stakeholders List */}
          <div className="lg:col-span-4 space-y-2 max-h-[680px] overflow-y-auto pr-1">
            <div className="text-xs font-bold uppercase tracking-wide lw-muted px-1 mb-1">
              {t.roleplay.selectPartner}
            </div>
            {ROLEPLAY_SCENARIOS.map((sc, i) => {
              const isSelected = i === scenarioIdx;
              const roleTrust = stakeholderRelationships[sc.counterpartyRole] ?? 75;
              return (
                <button
                  key={sc.id}
                  onClick={() => loadScenario(i)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                      : 'lw-panel hover:border-[#168A8A]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                    <span className={isSelected ? 'text-[#E99A43]' : 'text-[#168A8A] dark:text-[#4AD1D1]'}>
                      {isVi ? sc.counterpartyRoleVi ?? sc.counterpartyRole : sc.counterpartyRole}
                    </span>
                    <span className="font-mono opacity-80">{roleTrust}%</span>
                  </div>
                  <div className="text-xs font-bold mt-1 leading-snug">
                    {isVi ? sc.titleVi ?? sc.title : sc.title}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Conversation Workspace */}
          <div className="lg:col-span-8 lw-panel rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 lw-surface border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <UserCheck className="w-4 h-4 text-[#168A8A]" />
                  <span>
                    {t.roleplay.objectiveLabel}:{' '}
                    {isVi
                      ? scenario.learningObjectiveVi ?? scenario.learningObjective
                      : scenario.learningObjective}
                  </span>
                </div>
                <div className="text-[11px] lw-muted">
                  {t.roleplay.contextLabel}:{' '}
                  {isVi ? scenario.contextVi ?? scenario.context : scenario.context}
                </div>
              </div>
              <button
                onClick={() => loadScenario(scenarioIdx)}
                className="flex items-center gap-1 text-xs font-medium lw-muted hover:text-[var(--text-primary)] whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.roleplay.resetScenario}</span>
              </button>
            </div>

            {/* Transcript */}
            <div className="p-5 space-y-4 max-h-[340px] overflow-y-auto">
              {history.map((turn) => {
                if (turn.sender === 'feedback') {
                  const isGood = turn.quality === 'complete';
                  return (
                    <div
                      key={turn.id}
                      className={`p-3.5 rounded-xl border text-xs ${
                        isGood
                          ? 'bg-[#45A56A]/14 border-[#45A56A]/45'
                          : 'bg-[#E99A43]/15 border-[#E99A43]/50'
                      }`}
                    >
                      <div className="font-bold flex items-center gap-1.5 mb-1">
                        {isGood ? (
                          <CheckCircle2 className="w-4 h-4 text-[#45A56A]" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-[#E99A43]" />
                        )}
                        <span>{turn.author}</span>
                      </div>
                      <p className="leading-relaxed">{turn.text}</p>
                      {turn.missingItems && turn.missingItems.length > 0 && (
                        <div className="mt-2 font-semibold text-[#D9534D] dark:text-[#F28B86]">
                          {t.roleplay.missingLabel}: {turn.missingItems.join(' · ')}
                        </div>
                      )}
                    </div>
                  );
                }

                const isUser = turn.sender === 'user';
                return (
                  <div
                    key={turn.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <span className="text-[11px] font-medium lw-muted mb-1">
                      {turn.author}
                    </span>
                    <div
                      className={`max-w-xl px-4 py-3 rounded-xl text-sm leading-relaxed ${
                        isUser
                          ? 'bg-[#17232E] dark:bg-[#168A8A] text-white'
                          : 'lw-surface border border-[var(--border-subtle)]'
                      }`}
                    >
                      {turn.text}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Structured Choices + Optional Custom Input */}
            <div className="p-5 lw-surface border-t border-[var(--border-subtle)] space-y-4">
              {!finished ? (
                <>
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <MessageSquare className="w-4 h-4 text-[#168A8A]" />
                    <span>
                      {isVi
                        ? currentStep.promptHintVi ?? currentStep.promptHint
                        : currentStep.promptHint}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {currentStep.options.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => handleSelectOption(opt)}
                        className="w-full text-left p-3.5 rounded-xl lw-panel hover:border-[#168A8A] text-xs font-medium transition-colors"
                      >
                        {isVi ? opt.textVi ?? opt.text : opt.text}
                      </button>
                    ))}
                  </div>

                  {currentStep.allowFreeText && (
                    <form onSubmit={handleCustomSubmit} className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
                      <label className="text-[11px] font-semibold lw-muted block">
                        {t.roleplay.customInputLabel}
                      </label>
                      <div className="flex gap-2">
                        <input
                          value={customReply}
                          onChange={(e) => setCustomReply(e.target.value)}
                          placeholder={
                            isVi
                              ? currentStep.freeTextPlaceholderVi
                              : currentStep.freeTextPlaceholderEn
                          }
                          className="flex-1 px-3 py-2 rounded-lg lw-input text-xs focus:outline-none focus:border-[#168A8A]"
                        />
                        <button
                          type="submit"
                          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#168A8A] text-white text-xs font-semibold hover:opacity-90 shrink-0"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{t.roleplay.customSubmit}</span>
                        </button>
                      </div>
                    </form>
                  )}
                </>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-[#45A56A]">
                    {isVi
                      ? 'Hoàn tất trao đổi nghiệp vụ với đối tác!'
                      : 'Operational communication verified with stakeholder!'}
                  </span>
                  <button
                    onClick={() => loadScenario((scenarioIdx + 1) % ROLEPLAY_SCENARIOS.length)}
                    className="px-4 py-2 rounded-lg bg-[#17232E] dark:bg-[#168A8A] text-white text-xs font-semibold"
                  >
                    {isVi ? 'Chuyển đối tác tiếp theo →' : 'Next Stakeholder →'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
