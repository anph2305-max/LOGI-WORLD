import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileSearch,
  FileText,
  GitBranch,
  MapPin,
  Search,
  XCircle,
} from 'lucide-react';
import {
  DISCREPANCY_SCENARIOS,
  EXPORT_WORKFLOW,
  IMPORT_WORKFLOW,
  KNOWLEDGE_NODES,
  TRADE_DOCUMENTS,
} from '../data/academyData';
import { BUILDING_MAP } from '../data/worldBuildings';
import { getBuildingName, useI18n } from '../i18n/translations';
import { useLogiStore } from '../store/useLogiStore';

export const AcademyView: React.FC = () => {
  const { language, t, isVi } = useI18n();
  const academyTab = useLogiStore((s) => s.academyTab);
  const setAcademyTab = useLogiStore((s) => s.setAcademyTab);
  const selectedKnowledgeId = useLogiStore((s) => s.selectedKnowledgeId);
  const openKnowledgeTopic = useLogiStore((s) => s.openKnowledgeTopic);
  const setActiveNav = useLogiStore((s) => s.setActiveNav);
  const selectBuilding = useLogiStore((s) => s.selectBuilding);
  const awardLearningProgress = useLogiStore((s) => s.awardLearningProgress);
  const completedIds = useLogiStore((s) => s.completedIds);

  const [knowledgeSearch, setKnowledgeSearch] = useState('');
  const [quizChoice, setQuizChoice] = useState<Record<string, number>>({});
  const [workflowProcess, setWorkflowProcess] = useState<'export' | 'import'>('export');
  const [selectedStageId, setSelectedStageId] = useState<string>(EXPORT_WORKFLOW[0].id);

  const [selectedDocId, setSelectedDocId] = useState<string>(TRADE_DOCUMENTS[0].id);
  const [editedFields, setEditedFields] = useState<Record<string, string>>({});
  const [discrepancyIdx, setDiscrepancyIdx] = useState(0);
  const [discrepancyPick, setDiscrepancyPick] = useState<Record<string, number>>({});

  const filteredTopics = useMemo(() => {
    const q = knowledgeSearch.trim().toLowerCase();
    return KNOWLEDGE_NODES.filter((n) => {
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        (n.titleVi?.toLowerCase().includes(q) ?? false) ||
        n.category.toLowerCase().includes(q) ||
        (n.categoryVi?.toLowerCase().includes(q) ?? false) ||
        n.definition.toLowerCase().includes(q) ||
        (n.definitionVi?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [knowledgeSearch]);

  const activeTopic =
    KNOWLEDGE_NODES.find((k) => k.id === selectedKnowledgeId) ?? KNOWLEDGE_NODES[0];

  const stages = workflowProcess === 'export' ? EXPORT_WORKFLOW : IMPORT_WORKFLOW;
  const activeStage =
    stages.find((st) => st.id === selectedStageId) ?? stages[0];

  const activeDoc =
    TRADE_DOCUMENTS.find((d) => d.id === selectedDocId) ?? TRADE_DOCUMENTS[0];
  const activeDiscrepancy = DISCREPANCY_SCENARIOS[discrepancyIdx];

  const handleQuizSelect = (topicId: string, idx: number, correctIdx: number, title: string) => {
    setQuizChoice((prev) => ({ ...prev, [topicId]: idx }));
    if (idx === correctIdx) {
      awardLearningProgress(
        `quiz_${topicId}`,
        60,
        'International Trade',
        `Mastered Academy topic: ${title}`
      );
    }
  };

  const handleDiscrepancyPick = (
    scenarioId: string,
    idx: number,
    correctIdx: number,
    xp: number,
    title: string
  ) => {
    setDiscrepancyPick((prev) => ({ ...prev, [scenarioId]: idx }));
    if (idx === correctIdx) {
      awardLearningProgress(
        `disc_${scenarioId}`,
        xp,
        'Documentation',
        `Solved Document Discrepancy: ${title}`,
        'Document Compliance Auditor'
      );
    }
  };

  return (
    <div className="flex-1 overflow-y-auto lw-app p-4 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header & Sub-Tabs */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {t.academy.title}
            </h1>
            <p className="text-sm lw-muted mt-1">{t.academy.subtitle}</p>
          </div>
          <div className="flex items-center gap-1 p-1 lw-surface border rounded-lg">
            <button
              onClick={() => setAcademyTab('knowledge')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                academyTab === 'knowledge'
                  ? 'lw-panel shadow-xs font-semibold'
                  : 'lw-muted hover:text-[var(--text-primary)]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t.academy.tabKnowledge}</span>
            </button>
            <button
              onClick={() => setAcademyTab('workflows')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                academyTab === 'workflows'
                  ? 'lw-panel shadow-xs font-semibold'
                  : 'lw-muted hover:text-[var(--text-primary)]'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>{t.academy.tabWorkflows}</span>
            </button>
            <button
              onClick={() => setAcademyTab('documents')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                academyTab === 'documents'
                  ? 'lw-panel shadow-xs font-semibold'
                  : 'lw-muted hover:text-[var(--text-primary)]'
              }`}
            >
              <FileSearch className="w-3.5 h-3.5" />
              <span>{t.academy.tabDocuments}</span>
            </button>
          </div>
        </div>

        {/* TAB 1: KNOWLEDGE EXPLORER */}
        {academyTab === 'knowledge' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Topic Tree */}
            <div className="lg:col-span-4 lw-panel rounded-xl border p-4 space-y-3">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg lw-surface border">
                <Search className="w-4 h-4 lw-muted" />
                <input
                  value={knowledgeSearch}
                  onChange={(e) => setKnowledgeSearch(e.target.value)}
                  placeholder={
                    isVi
                      ? 'Lọc chủ đề (port, FIFO, HS code, L/C)...'
                      : 'Filter topics (port, FIFO, HS code, L/C)...'
                  }
                  className="w-full text-xs bg-transparent focus:outline-none"
                />
              </div>
              <div className="space-y-1.5 max-h-[600px] overflow-y-auto pr-1">
                {filteredTopics.map((node) => {
                  const isSelected = node.id === activeTopic.id;
                  const done = completedIds.includes(`quiz_${node.id}`);
                  const nodeCat = isVi && node.categoryVi ? node.categoryVi : node.category;
                  const nodeTitle = isVi && node.titleVi ? node.titleVi : node.title;
                  return (
                    <button
                      key={node.id}
                      onClick={() => openKnowledgeTopic(node.id)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        isSelected
                          ? 'bg-[#168A8A]/14 border-[#168A8A] font-semibold'
                          : 'lw-panel border-[var(--border-subtle)] lw-muted hover:border-[#168A8A]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-medium text-[#168A8A] dark:text-[#4AD1D1]">
                        <span>{nodeCat}</span>
                        {done && (
                          <span className="flex items-center gap-1 text-[#45A56A]">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{isVi ? 'Đã nắm vững' : 'Mastered'}</span>
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-semibold text-[var(--text-primary)] mt-0.5 leading-snug">
                        {nodeTitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Topic Detail + Quiz */}
            <div className="lg:col-span-8 lw-panel rounded-xl border p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
                <div>
                  <div className="text-xs font-medium text-[#168A8A] dark:text-[#4AD1D1]">
                    {isVi && activeTopic.categoryVi ? activeTopic.categoryVi : activeTopic.category} ·{' '}
                    {isVi ? 'Công trình liên kết:' : 'Linked Location:'}{' '}
                    {getBuildingName(
                      activeTopic.relatedBuildingId,
                      language,
                      BUILDING_MAP[activeTopic.relatedBuildingId].name
                    )}
                  </div>
                  <h2 className="text-xl font-bold mt-1">
                    {isVi && activeTopic.titleVi ? activeTopic.titleVi : activeTopic.title}
                  </h2>
                </div>
                <button
                  onClick={() => {
                    setActiveNav('world');
                    selectBuilding(activeTopic.relatedBuildingId, true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#17232E] dark:bg-[#168A8A] text-white text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{t.academy.openIn3d}</span>
                </button>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider lw-muted mb-1">
                    {t.academy.definition}
                  </h3>
                  <p className="leading-relaxed">
                    {isVi && activeTopic.definitionVi
                      ? activeTopic.definitionVi
                      : activeTopic.definition}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider lw-muted mb-1">
                    {t.academy.explanation}
                  </h3>
                  <p className="leading-relaxed lw-muted">
                    {isVi && activeTopic.explanationVi
                      ? activeTopic.explanationVi
                      : activeTopic.explanation}
                  </p>
                </div>

                <div className="p-4 rounded-lg lw-surface border">
                  <h3 className="text-xs font-semibold mb-1">{t.academy.example}</h3>
                  <p className="text-xs lw-muted leading-relaxed">
                    {isVi && activeTopic.exampleVi
                      ? activeTopic.exampleVi
                      : activeTopic.example}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <h3 className="text-xs font-semibold mb-2">{t.academy.mistakes}</h3>
                    <ul className="space-y-1.5 text-xs lw-muted">
                      {(isVi && activeTopic.commonMistakesVi
                        ? activeTopic.commonMistakesVi
                        : activeTopic.commonMistakes
                      ).map((m) => (
                        <li key={m}>• {m}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold mb-2">
                      {isVi ? 'Khái niệm liên quan' : 'Related Concepts'}
                    </h3>
                    <div className="text-xs text-[#168A8A] dark:text-[#4AD1D1]">
                      {(isVi && activeTopic.relatedConceptsVi
                        ? activeTopic.relatedConceptsVi
                        : activeTopic.relatedConcepts
                      ).join(' · ')}
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Quiz */}
              <div className="pt-5 border-t border-[var(--border-subtle)] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">
                    {t.academy.quizTitle} (+60 XP)
                  </h3>
                  {completedIds.includes(`quiz_${activeTopic.id}`) && (
                    <span className="text-xs font-semibold text-[#45A56A]">
                      {isVi ? 'Đã hoàn thành' : 'Completed'}
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium">
                  {isVi && activeTopic.quiz.questionVi
                    ? activeTopic.quiz.questionVi
                    : activeTopic.quiz.question}
                </p>
                <div className="space-y-2">
                  {(isVi && activeTopic.quiz.optionsVi
                    ? activeTopic.quiz.optionsVi
                    : activeTopic.quiz.options
                  ).map((opt, idx) => {
                    const picked = quizChoice[activeTopic.id];
                    const isPicked = picked === idx;
                    const isCorrect = idx === activeTopic.quiz.correctIndex;
                    let cls =
                      'border-[var(--border-subtle)] lw-panel hover:border-[#168A8A]';
                    if (picked !== undefined) {
                      if (isCorrect) {
                        cls =
                          'border-[#45A56A] bg-[#45A56A]/18 text-[#1D5432] dark:text-[#9BE2B5]';
                      } else if (isPicked) {
                        cls =
                          'border-[#D9534D] bg-[#D9534D]/15 text-[#7D2B1F] dark:text-[#F4A6A3]';
                      }
                    }
                    return (
                      <button
                        key={opt}
                        onClick={() =>
                          handleQuizSelect(
                            activeTopic.id,
                            idx,
                            activeTopic.quiz.correctIndex,
                            isVi && activeTopic.titleVi ? activeTopic.titleVi : activeTopic.title
                          )
                        }
                        className={`w-full text-left px-4 py-2.5 rounded-lg border text-xs font-medium transition-colors flex items-center justify-between gap-3 ${cls}`}
                      >
                        <span>{opt}</span>
                        {picked !== undefined && isCorrect && (
                          <CheckCircle2 className="w-4 h-4 text-[#45A56A] shrink-0" />
                        )}
                        {picked !== undefined && isPicked && !isCorrect && (
                          <XCircle className="w-4 h-4 text-[#D9534D] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {quizChoice[activeTopic.id] !== undefined && (
                  <p className="text-xs lw-muted bg-[#168A8A]/10 border border-[#168A8A]/30 p-3 rounded-lg">
                    {isVi && activeTopic.quiz.explanationVi
                      ? activeTopic.quiz.explanationVi
                      : activeTopic.quiz.explanation}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: EXPORT & IMPORT WORKFLOWS */}
        {academyTab === 'workflows' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-1 p-1 lw-surface border rounded-lg">
                <button
                  onClick={() => {
                    setWorkflowProcess('export');
                    setSelectedStageId(EXPORT_WORKFLOW[0].id);
                  }}
                  className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    workflowProcess === 'export'
                      ? 'lw-panel shadow-xs'
                      : 'lw-muted'
                  }`}
                >
                  {t.academy.exportFlow} (9)
                </button>
                <button
                  onClick={() => {
                    setWorkflowProcess('import');
                    setSelectedStageId(IMPORT_WORKFLOW[0].id);
                  }}
                  className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    workflowProcess === 'import'
                      ? 'lw-panel shadow-xs'
                      : 'lw-muted'
                  }`}
                >
                  {t.academy.importFlow} (6)
                </button>
              </div>
              <span className="text-xs lw-muted">
                {isVi
                  ? 'Lưu ý: Các chặng gắn nhãn Parallel Track diễn ra song song thay vì nối tiếp tuần tự.'
                  : 'Note: Stages marked as Parallel Tracks occur concurrently rather than strictly sequentially.'}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Stage Timeline */}
              <div className="lg:col-span-5 space-y-2">
                {stages.map((st) => {
                  const isSel = st.id === activeStage.id;
                  return (
                    <button
                      key={st.id}
                      onClick={() => setSelectedStageId(st.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                        isSel
                          ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                          : 'lw-panel border-[var(--border-subtle)] hover:border-[#168A8A]'
                      }`}
                    >
                      <div>
                        <div
                          className={`text-[11px] font-mono ${
                            isSel ? 'text-[#DCEFEB]' : 'text-[#168A8A] dark:text-[#4AD1D1]'
                          }`}
                        >
                          {isVi ? 'Chặng' : 'Stage'} 0{st.order}
                          {st.parallelGroup ? ` · Parallel: ${st.parallelGroup}` : ''}
                        </div>
                        <div className="text-sm font-semibold mt-0.5">
                          {st.title}
                        </div>
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 ${
                          isSel ? 'text-[#E99A43]' : 'lw-muted'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Stage Detail Card */}
              <div className="lg:col-span-7 lw-panel rounded-xl border p-6 space-y-5">
                <div className="pb-4 border-b border-[var(--border-subtle)]">
                  <div className="text-xs font-mono text-[#168A8A] dark:text-[#4AD1D1]">
                    {workflowProcess.toUpperCase()} {isVi ? 'CHẶNG' : 'STAGE'} 0{activeStage.order} ·{' '}
                    {isVi ? 'Phụ trách:' : 'Responsible:'} {activeStage.responsibleParty}
                  </div>
                  <h2 className="text-xl font-bold mt-1">{activeStage.title}</h2>
                  <p className="text-sm lw-muted mt-2 leading-relaxed">
                    {activeStage.purpose}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                  <div>
                    <h3 className="font-semibold mb-2">
                      {isVi ? 'Thông tin đầu vào bắt buộc' : 'Required Information'}
                    </h3>
                    <ul className="space-y-1 lw-muted">
                      {activeStage.requiredInfo.map((info) => (
                        <li key={info}>• {info}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">
                      {isVi ? 'Chứng từ liên quan' : 'Required Documents'}
                    </h3>
                    <ul className="space-y-1 text-[#168A8A] dark:text-[#4AD1D1] font-medium">
                      {activeStage.requiredDocuments.map((doc) => (
                        <li key={doc}>• {doc}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-[var(--border-subtle)] text-xs">
                  <div>
                    <h3 className="font-semibold mb-2">
                      {isVi ? 'Điều kiện tiên quyết' : 'Dependencies'}
                    </h3>
                    <ul className="space-y-1 lw-muted">
                      {activeStage.dependencies.map((dep) => (
                        <li key={dep}>• {dep}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#C06D1C] dark:text-[#E99A43] mb-2">
                      {isVi ? 'Lỗi quy trình thường gặp' : 'Common Process Errors'}
                    </h3>
                    <ul className="space-y-1 lw-muted">
                      {activeStage.commonErrors.map((err) => (
                        <li key={err}>• {err}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-3.5 rounded-lg lw-surface border flex items-center justify-between text-xs">
                  <span className="lw-muted">
                    {isVi ? 'Bước bàn giao tiếp theo:' : 'Next Handoff:'}{' '}
                    <strong className="text-[var(--text-primary)]">
                      {activeStage.nextStep}
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DOCUMENT CENTER & DISCREPANCY DETECTIVE */}
        {academyTab === 'documents' && (
          <div className="space-y-8">
            {/* Document Library + Field Practice */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 lw-panel rounded-xl border p-3 space-y-1.5 max-h-[480px] overflow-y-auto">
                <div className="px-2 py-1 text-xs font-semibold lw-muted">
                  {t.academy.docLibrary} ({TRADE_DOCUMENTS.length})
                </div>
                {TRADE_DOCUMENTS.map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg border text-xs transition-colors flex items-center justify-between gap-2 ${
                      doc.id === activeDoc.id
                        ? 'bg-[#168A8A]/15 border-[#168A8A] font-semibold'
                        : 'lw-panel border-transparent hover:bg-[var(--bg-secondary)] lw-muted'
                    }`}
                  >
                    <span className="truncate">{isVi && doc.nameVi ? doc.nameVi : doc.name}</span>
                    <span className="font-mono text-[10px] text-[#168A8A] dark:text-[#4AD1D1] shrink-0">
                      {doc.shortCode}
                    </span>
                  </button>
                ))}
              </div>

              <div className="lg:col-span-8 lw-panel rounded-xl border p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
                  <div>
                    <div className="text-xs font-medium text-[#168A8A] dark:text-[#4AD1D1]">
                      {isVi && activeDoc.categoryVi ? activeDoc.categoryVi : activeDoc.category} ·{' '}
                      {isVi ? 'Phát hành bởi' : 'Issued by'}{' '}
                      {isVi && activeDoc.issuerVi ? activeDoc.issuerVi : activeDoc.issuer}
                    </div>
                    <h2 className="text-xl font-bold mt-0.5 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-[#168A8A]" />
                      <span>{isVi && activeDoc.nameVi ? activeDoc.nameVi : activeDoc.name}</span>
                    </h2>
                  </div>
                </div>

                <p className="text-sm lw-muted leading-relaxed">
                  {isVi && activeDoc.purposeVi ? activeDoc.purposeVi : activeDoc.purpose}
                </p>

                <div className="space-y-3">
                  <h3 className="text-xs font-semibold">
                    {isVi
                      ? 'Trường dữ liệu chứng từ (Thực hành chỉnh sửa)'
                      : 'Interactive Document Fields (Practice Editing)'}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeDoc.keyFields.map((f) => {
                      const key = `${activeDoc.id}_${f.label}`;
                      const val = editedFields[key] ?? f.sampleValue;
                      return (
                        <div
                          key={f.label}
                          className="p-3 rounded-lg lw-surface border"
                        >
                          <div className="text-[11px] font-medium lw-muted mb-1">
                            {f.label}
                          </div>
                          {f.editable ? (
                            <input
                              value={val}
                              onChange={(e) =>
                                setEditedFields((prev) => ({
                                  ...prev,
                                  [key]: e.target.value,
                                }))
                              }
                              className="w-full px-2.5 py-1.5 rounded border lw-input text-xs font-mono focus:outline-none focus:border-[#168A8A]"
                            />
                          ) : (
                            <div className="text-xs font-mono font-medium">
                              {val}
                            </div>
                          )}
                          {f.hint && (
                            <div className="text-[10px] text-[#168A8A] dark:text-[#4AD1D1] mt-1">
                              {f.hint}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="text-xs lw-muted pt-2 border-t border-[var(--border-subtle)]">
                  {isVi ? 'Sử dụng tại:' : 'Used in:'}{' '}
                  {activeDoc.relatedProcesses.join(' · ')}
                </div>
              </div>
            </div>

            {/* Discrepancy Detective Interactive Challenges */}
            <div className="lw-panel rounded-xl border p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
                <div>
                  <h2 className="text-lg font-bold">{t.academy.discrepancyTitle}</h2>
                  <p className="text-xs lw-muted mt-0.5">
                    {isVi
                      ? 'Đối chiếu cặp chứng từ để phát hiện sai lệch trước khi bị Hải quan giữ hàng hoặc Ngân hàng từ chối L/C.'
                      : 'Compare paired trade documents to catch errors before Customs Hold or Bank L/C rejection.'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {DISCREPANCY_SCENARIOS.map((sc, i) => (
                    <button
                      key={sc.id}
                      onClick={() => setDiscrepancyIdx(i)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        i === discrepancyIdx
                          ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                          : 'lw-surface lw-muted border-[var(--border-subtle)]'
                      }`}
                    >
                      {isVi ? `Tình huống 0${i + 1}` : `Case 0${i + 1}`}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-base font-semibold">{activeDiscrepancy.title}</h3>
                <p className="text-xs lw-muted mt-1">{activeDiscrepancy.description}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[activeDiscrepancy.docA, activeDiscrepancy.docB].map((doc) => (
                  <div key={doc.name} className="p-4 rounded-xl lw-surface border">
                    <div className="text-xs font-bold pb-2 mb-2 border-b border-[var(--border-subtle)]">
                      {doc.name}
                    </div>
                    <dl className="space-y-1.5 text-xs">
                      {Object.entries(doc.fields).map(([k, v]) => (
                        <div key={k} className="flex justify-between gap-3">
                          <dt className="lw-muted">{k}</dt>
                          <dd className="font-mono font-medium text-right">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 pt-2">
                <div className="text-sm font-semibold">{activeDiscrepancy.question}</div>
                {activeDiscrepancy.options.map((opt, idx) => {
                  const picked = discrepancyPick[activeDiscrepancy.id];
                  const isCorrect = idx === activeDiscrepancy.correctIndex;
                  let cls =
                    'border-[var(--border-subtle)] lw-panel hover:border-[#168A8A]';
                  if (picked !== undefined) {
                    if (isCorrect)
                      cls =
                        'border-[#45A56A] bg-[#45A56A]/18 text-[#1D5432] dark:text-[#9BE2B5]';
                    else if (picked === idx)
                      cls =
                        'border-[#D9534D] bg-[#D9534D]/15 text-[#7D2B1F] dark:text-[#F4A6A3]';
                  }
                  return (
                    <button
                      key={opt}
                      onClick={() =>
                        handleDiscrepancyPick(
                          activeDiscrepancy.id,
                          idx,
                          activeDiscrepancy.correctIndex,
                          activeDiscrepancy.xpReward,
                          activeDiscrepancy.title
                        )
                      }
                      className={`w-full text-left px-4 py-2.5 rounded-lg border text-xs font-medium transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
                {discrepancyPick[activeDiscrepancy.id] !== undefined && (
                  <div className="p-3.5 rounded-lg bg-[#168A8A]/12 border border-[#168A8A]/35 text-xs">
                    <strong>{isVi ? 'Giải thích kiểm toán:' : 'Audit Explanation:'}</strong>{' '}
                    {activeDiscrepancy.explanation}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
