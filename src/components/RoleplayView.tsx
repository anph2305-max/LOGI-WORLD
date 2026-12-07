import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  Eye,
  FileCheck2,
  FileText,
  Info,
  Layers,
  MapPin,
  MessageSquare,
  PanelLeft,
  PanelRight,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import {
  CONVERSATION_NODES,
  PLAYER_ROLES,
  STAKEHOLDER_PERSONAS,
  WORKPLACE_ATTACHMENTS,
} from '../data/workplaceCommsData';
import { BUILDING_MAP } from '../data/worldBuildings';
import { getBuildingShort, useI18n } from '../i18n/translations';
import { useLogiStore } from '../store/useLogiStore';
import {
  ChatAttachment,
  PlayerRoleId,
  StakeholderContactId,
  StakeholderPersona,
  WorkplaceContextualAction,
  WorkplaceResponseOption,
} from '../types/logistics';

const CONTACT_ORDER: StakeholderContactId[] = [
  'supervisor',
  'freight_forwarder',
  'carrier',
  'customs_broker',
  'warehouse',
  'seller',
  'buyer',
  'supplier',
  'bank',
  'insurance',
  'system',
];

const AVATAR_TONES: Record<StakeholderPersona['avatarTone'], string> = {
  navy: 'bg-[#17232E] text-white dark:bg-[#263746]',
  teal: 'bg-[#168A8A] text-white',
  amber: 'bg-[#E99A43] text-[#17232E]',
  slate: 'bg-[#4B5E6D] text-white',
  forest: 'bg-[#357A52] text-white',
};

export const RoleplayView: React.FC = () => {
  const { language, t, isVi } = useI18n();

  const playerRoleId = useLogiStore((s) => s.playerRoleId);
  const playerMetrics = useLogiStore((s) => s.playerMetrics);
  const activeContactId = useLogiStore((s) => s.activeContactId);
  const conversations = useLogiStore((s) => s.conversations);
  const activeNodeByContact = useLogiStore((s) => s.activeNodeByContact);
  const dailyTasks = useLogiStore((s) => s.dailyTasks);
  const deadlines = useLogiStore((s) => s.deadlines);
  const verifiedDocuments = useLogiStore((s) => s.verifiedDocuments);
  const discoveredIntel = useLogiStore((s) => s.discoveredIntel);
  const stakeholderRelationships = useLogiStore((s) => s.stakeholderRelationships);
  const shipments = useLogiStore((s) => s.shipments);
  const activeShipmentId = useLogiStore((s) => s.activeShipmentId);

  const setPlayerRole = useLogiStore((s) => s.setPlayerRole);
  const selectContact = useLogiStore((s) => s.selectContact);
  const verifyDocument = useLogiStore((s) => s.verifyDocument);
  const sendOptionReply = useLogiStore((s) => s.sendOptionReply);
  const sendFreeTextReply = useLogiStore((s) => s.sendFreeTextReply);
  const executeWorkplaceAction = useLogiStore((s) => s.executeWorkplaceAction);
  const resetWorkplaceComms = useLogiStore((s) => s.resetWorkplaceComms);
  const selectBuilding = useLogiStore((s) => s.selectBuilding);
  const setActiveNav = useLogiStore((s) => s.setActiveNav);

  const [contactSearch, setContactSearch] = useState('');
  const [contactFilter, setContactFilter] = useState<'all' | 'unread'>('all');
  const [profileOpen, setProfileOpen] = useState(false);
  const [replyMode, setReplyMode] = useState<'quick' | 'write' | 'action'>('quick');
  const [freeText, setFreeText] = useState('');
  const [inspectedDoc, setInspectedDoc] = useState<ChatAttachment | null>(null);
  const [mobileContactsOpen, setMobileContactsOpen] = useState(false);
  const [mobileContextOpen, setMobileContextOpen] = useState(false);
  const [isTypingReply, setIsTypingReply] = useState(false);

  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimerRef = useRef<number | null>(null);

  const playerRole = PLAYER_ROLES[playerRoleId];
  const persona = STAKEHOLDER_PERSONAS[activeContactId];
  const messages = conversations[activeContactId] ?? [];
  const activeNodeId = activeNodeByContact[activeContactId];
  const activeNode = activeNodeId ? CONVERSATION_NODES[activeNodeId] : undefined;

  const activeShipment = useMemo(
    () => shipments.find((s) => s.id === activeShipmentId) ?? shipments[0],
    [shipments, activeShipmentId]
  );

  const completedTasksCount = dailyTasks.filter((task) => task.completed).length;

  const filteredContacts = useMemo(() => {
    const q = contactSearch.trim().toLowerCase();
    return CONTACT_ORDER.filter((cid) => {
      const p = STAKEHOLDER_PERSONAS[cid];
      const msgs = conversations[cid] ?? [];
      const unread = msgs.filter((m) => !m.read).length;
      if (contactFilter === 'unread' && unread === 0) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.company.toLowerCase().includes(q) ||
        p.jobTitle.toLowerCase().includes(q) ||
        p.jobTitleVi.toLowerCase().includes(q) ||
        p.roleCategory.toLowerCase().includes(q) ||
        p.roleCategoryVi.toLowerCase().includes(q)
      );
    });
  }, [contactSearch, contactFilter, conversations]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeContactId, messages.length]);

  useEffect(() => {
    setProfileOpen(false);
    setFreeText('');
    if (activeNode) {
      setReplyMode('quick');
    } else {
      setReplyMode('write');
    }
  }, [activeContactId, activeNodeId]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  const triggerTypingPulse = () => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
    }
    setIsTypingReply(true);
    typingTimerRef.current = window.setTimeout(() => {
      setIsTypingReply(false);
    }, 260);
  };

  const handleSelectOption = (option: WorkplaceResponseOption) => {
    triggerTypingPulse();
    sendOptionReply(activeContactId, option);
  };

  const handleSendFreeText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!freeText.trim()) return;
    triggerTypingPulse();
    sendFreeTextReply(activeContactId, freeText);
    setFreeText('');
  };

  const handleExecuteAction = (action: WorkplaceContextualAction) => {
    if (action.actionType !== 'inspect_3d_node') {
      triggerTypingPulse();
    }
    executeWorkplaceAction(activeContactId, action);
  };

  const handleJumpTo3D = (buildingId: StakeholderPersona['linkedBuildingId']) => {
    if (!buildingId) return;
    selectBuilding(buildingId, true, true, 'export');
    setActiveNav('world');
  };

  const nextPendingTask = dailyTasks.find(
    (task) => !task.completed && task.contactId !== activeContactId
  );

  const trustScore = stakeholderRelationships[persona.relationshipKey] ?? 75;

  const renderContactList = (onPickExtra?: () => void) => (
    <div className="flex flex-col h-full min-h-0">
      <div className="p-3 border-b border-[var(--border-subtle)] space-y-2.5 shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider lw-muted">
            {t.roleplay.selectPartner}
          </span>
          <span className="text-[11px] font-mono lw-muted tabular-nums">
            {CONTACT_ORDER.length}
          </span>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 lw-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            value={contactSearch}
            onChange={(e) => setContactSearch(e.target.value)}
            placeholder={t.comms.searchContacts}
            className="w-full pl-8 pr-2.5 py-1.5 rounded-lg lw-input text-xs focus:outline-none focus:border-[#168A8A]"
          />
        </div>

        <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg lw-surface border border-[var(--border-subtle)]">
          <button
            onClick={() => setContactFilter('all')}
            className={`py-1 rounded-md text-[11px] font-semibold transition-colors ${
              contactFilter === 'all'
                ? 'bg-[#17232E] text-white dark:bg-[#168A8A]'
                : 'lw-muted hover:text-[var(--text-primary)]'
            }`}
          >
            {t.comms.filterAll}
          </button>
          <button
            onClick={() => setContactFilter('unread')}
            className={`py-1 rounded-md text-[11px] font-semibold transition-colors ${
              contactFilter === 'unread'
                ? 'bg-[#17232E] text-white dark:bg-[#168A8A]'
                : 'lw-muted hover:text-[var(--text-primary)]'
            }`}
          >
            {t.comms.filterUnread}
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-[var(--border-subtle)]">
        {filteredContacts.length === 0 ? (
          <div className="p-5 text-center text-xs lw-muted">{t.comms.emptyFilter}</div>
        ) : (
          filteredContacts.map((cid) => {
            const p = STAKEHOLDER_PERSONAS[cid];
            const msgs = conversations[cid] ?? [];
            const lastMsg = msgs[msgs.length - 1];
            const unread = msgs.filter((m) => !m.read).length;
            const isSelected = cid === activeContactId;
            const isFocus = playerRole.focusContacts.includes(cid);

            return (
              <button
                key={cid}
                onClick={() => {
                  selectContact(cid);
                  onPickExtra?.();
                }}
                className={`w-full text-left px-3 py-2.5 transition-colors flex items-start gap-2.5 ${
                  isSelected
                    ? 'bg-[#168A8A]/12 dark:bg-[#168A8A]/20'
                    : 'hover:bg-[var(--bg-secondary)]'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${AVATAR_TONES[p.avatarTone]}`}
                >
                  {p.avatarInitials}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`text-xs font-semibold truncate ${
                        isSelected ? 'text-[#168A8A] dark:text-[#4AD1D1]' : ''
                      }`}
                    >
                      {p.name}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {lastMsg && (
                        <span className="text-[10px] font-mono lw-muted tabular-nums">
                          {lastMsg.timestamp}
                        </span>
                      )}
                      {unread > 0 && (
                        <span className="min-w-[16px] h-4 px-1 rounded-full bg-[#E99A43] text-[#17232E] text-[10px] font-mono font-bold tabular-nums flex items-center justify-center">
                          {unread}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-[11px] lw-muted truncate mt-0.5">
                    {isVi ? p.roleCategoryVi : p.roleCategory} · {p.company}
                  </div>

                  <div className="flex items-center justify-between gap-1.5 mt-1">
                    <span className="text-[11px] lw-muted truncate">
                      {lastMsg
                        ? isVi
                          ? lastMsg.textVi ?? lastMsg.text
                          : lastMsg.text
                        : ''}
                    </span>
                    {isFocus && (
                      <span className="text-[9px] font-mono uppercase tracking-wide text-[#168A8A] dark:text-[#4AD1D1] shrink-0">
                        {p.linkedBuildingId ? '3D' : 'Desk'}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  const renderContextSidebar = (onJumpExtra?: () => void) => {
    const currentLocName = activeShipment
      ? getBuildingShort(
          activeShipment.currentLocation,
          language,
          BUILDING_MAP[activeShipment.currentLocation]?.shortName ?? activeShipment.currentLocation
        )
      : '—';
    const nextDestName =
      activeShipment && activeShipment.nextDestination
        ? getBuildingShort(
            activeShipment.nextDestination,
            language,
            BUILDING_MAP[activeShipment.nextDestination]?.shortName ?? activeShipment.nextDestination
          )
        : isVi
        ? 'Đích đến'
        : 'Final';

    return (
      <div className="p-3.5 space-y-4">
        {/* Active Shipment Snapshot */}
        {activeShipment && (
          <section className="rounded-xl lw-surface border border-[var(--border-subtle)] p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider lw-muted">
                {t.comms.activeShipmentTitle}
              </span>
              <span className="text-[11px] font-mono font-bold text-[#168A8A] dark:text-[#4AD1D1]">
                {activeShipment.id}
              </span>
            </div>

            <div className="text-xs font-semibold leading-snug">
              {activeShipment.cargo}
            </div>

            <div className="text-[11px] lw-muted flex flex-wrap items-center gap-x-1.5 gap-y-0.5 tabular-nums">
              <span className="font-semibold text-[var(--text-primary)]">
                {activeShipment.incoterm}
              </span>
              <span>·</span>
              <span>{activeShipment.containerType}</span>
              <span>·</span>
              <span>{t.statuses[activeShipment.status]}</span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] pt-1 border-t border-[var(--border-subtle)]">
              <MapPin className="w-3.5 h-3.5 text-[#168A8A] shrink-0" />
              <span className="truncate font-medium">{currentLocName}</span>
              <ArrowRight className="w-3 h-3 lw-muted shrink-0" />
              <span className="truncate lw-muted">{nextDestName}</span>
            </div>

            <button
              onClick={() => setActiveNav('world')}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg border border-[var(--border-subtle)] lw-panel hover:border-[#168A8A] text-[11px] font-semibold transition-colors"
            >
              <Compass className="w-3.5 h-3.5 text-[#168A8A]" />
              <span>{t.missions.viewInWorldBtn}</span>
            </button>
          </section>
        )}

        {/* Daily Tasks */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider lw-muted flex items-center gap-1.5">
              <ClipboardCheck className="w-3.5 h-3.5 text-[#168A8A]" />
              <span>{t.comms.dailyTasksTitle}</span>
            </span>
            <span className="text-[11px] font-mono font-semibold tabular-nums">
              {completedTasksCount}/{dailyTasks.length}
            </span>
          </div>

          <div className="space-y-1.5">
            {dailyTasks.map((task) => {
              const targetPersona = STAKEHOLDER_PERSONAS[task.contactId];
              const isCurrentThread = task.contactId === activeContactId;
              return (
                <button
                  key={task.id}
                  onClick={() => {
                    selectContact(task.contactId);
                    onJumpExtra?.();
                  }}
                  className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                    task.completed
                      ? 'lw-surface border-[var(--border-subtle)] opacity-70'
                      : isCurrentThread
                      ? 'bg-[#168A8A]/10 border-[#168A8A]/50'
                      : 'lw-panel hover:border-[#168A8A]'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 shrink-0">
                      {task.completed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#45A56A]" />
                      ) : (
                        <span
                          className={`block w-3.5 h-3.5 rounded-full border ${
                            task.priority === 'high'
                              ? 'border-[#E99A43]'
                              : 'border-[var(--border-subtle)]'
                          }`}
                        />
                      )}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div
                        className={`text-xs font-semibold leading-snug ${
                          task.completed ? 'line-through' : ''
                        }`}
                      >
                        {isVi ? task.titleVi : task.title}
                      </div>
                      <div className="text-[10px] lw-muted mt-0.5 flex items-center justify-between gap-1">
                        <span className="truncate">{targetPersona.name}</span>
                        <span className="font-mono shrink-0">
                          {isVi ? task.deadlineLabelVi : task.deadlineLabel}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Cut-Off Deadlines */}
        <section className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider lw-muted flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#E99A43]" />
            <span>{t.comms.deadlinesTitle}</span>
          </div>
          <div className="space-y-1.5">
            {deadlines.map((dl) => (
              <button
                key={dl.id}
                onClick={() => {
                  selectContact(dl.ownerContactId);
                  onJumpExtra?.();
                }}
                className="w-full text-left px-2.5 py-2 rounded-lg lw-surface border border-[var(--border-subtle)] hover:border-[#168A8A] transition-colors flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold truncate">
                    {isVi ? dl.titleVi : dl.title}
                  </div>
                  <div className="text-[10px] lw-muted truncate">
                    {STAKEHOLDER_PERSONAS[dl.ownerContactId].name}
                  </div>
                </div>
                <span
                  className={`text-[10px] font-mono font-bold shrink-0 ${
                    dl.urgency === 'critical'
                      ? 'text-[#D9534D] dark:text-[#F28B86]'
                      : dl.urgency === 'approaching'
                      ? 'text-[#B86A14] dark:text-[#E99A43]'
                      : 'lw-muted'
                  }`}
                >
                  {isVi ? dl.dueLabelVi : dl.dueLabel}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Verified Documents */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider lw-muted flex items-center gap-1.5">
              <FileCheck2 className="w-3.5 h-3.5 text-[#45A56A]" />
              <span>{t.comms.verifiedDocsTitle}</span>
            </span>
            <span className="text-[11px] font-mono lw-muted tabular-nums">
              {verifiedDocuments.length}/{Object.keys(WORKPLACE_ATTACHMENTS).length}
            </span>
          </div>

          <div className="space-y-1">
            {Object.values(WORKPLACE_ATTACHMENTS).map((doc) => {
              const isVerified = verifiedDocuments.includes(doc.id);
              return (
                <button
                  key={doc.id}
                  onClick={() => setInspectedDoc(doc)}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] lw-surface hover:border-[#168A8A] flex items-center justify-between gap-2 text-[11px]"
                >
                  <span className="truncate font-medium">
                    {isVi ? doc.titleVi ?? doc.title : doc.title}
                  </span>
                  <span
                    className={`text-[10px] font-mono font-semibold shrink-0 ${
                      isVerified ? 'text-[#45A56A]' : 'lw-muted'
                    }`}
                  >
                    {isVerified ? t.comms.verifiedDocBadge : doc.docType}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Discovered Intel (Non-Omniscience Tracker) */}
        <section className="space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider lw-muted flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#168A8A]" />
            <span>{t.comms.discoveredIntelTitle}</span>
          </div>
          <ul className="space-y-1.5">
            {discoveredIntel.map((item) => (
              <li
                key={item.id}
                className="px-2.5 py-2 rounded-lg lw-surface border border-[var(--border-subtle)] text-[11px] leading-snug"
              >
                <div>{isVi ? item.textVi : item.text}</div>
                <div className="text-[10px] lw-muted mt-0.5 font-mono">{item.source}</div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col lw-app overflow-hidden">
      {/* Top Role Briefing & Performance Bar */}
      <div className="shrink-0 lw-panel border-b border-[var(--border-subtle)] px-3 lg:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          {/* Mobile Drawer Toggles */}
          <button
            onClick={() => setMobileContactsOpen(true)}
            className="lg:hidden flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg lw-surface border border-[var(--border-subtle)] text-xs font-semibold"
          >
            <PanelLeft className="w-3.5 h-3.5 text-[#168A8A]" />
            <span>{t.comms.filterAll}</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[#17232E] dark:bg-[#168A8A] text-white flex items-center justify-center shrink-0">
              <Briefcase className="w-3.5 h-3.5" />
            </span>
            <div>
              <label htmlFor="player-role-select" className="sr-only">
                {t.comms.roleLabel}
              </label>
              <select
                id="player-role-select"
                value={playerRoleId}
                onChange={(e) => setPlayerRole(e.target.value as PlayerRoleId)}
                className="text-xs lg:text-sm font-bold bg-transparent focus:outline-none cursor-pointer pr-1"
              >
                {(Object.keys(PLAYER_ROLES) as PlayerRoleId[]).map((rid) => {
                  const r = PLAYER_ROLES[rid];
                  return (
                    <option key={rid} value={rid} className="text-black bg-white">
                      {isVi ? r.jobTitleVi : r.jobTitle}
                    </option>
                  );
                })}
              </select>
              <div className="text-[11px] lw-muted flex flex-wrap items-center gap-x-1.5">
                <span>{playerRole.company}</span>
                <span>·</span>
                <span>
                  {t.comms.reportsTo}: {playerRole.supervisorName}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Metrics + Controls */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="hidden md:flex items-center gap-3 text-[11px] px-3 py-1.5 rounded-lg lw-surface border border-[var(--border-subtle)] tabular-nums">
            <div>
              <span className="lw-muted">{t.comms.metrics.tasks}: </span>
              <span className="font-mono font-bold text-[#168A8A] dark:text-[#4AD1D1]">
                {completedTasksCount}/{dailyTasks.length}
              </span>
            </div>
            <span className="lw-muted">·</span>
            <div>
              <span className="lw-muted">{t.comms.metrics.docs}: </span>
              <span className="font-mono font-bold">{playerMetrics.docAccuracy}%</span>
            </div>
            <span className="lw-muted">·</span>
            <div>
              <span className="lw-muted">{t.comms.metrics.onTime}: </span>
              <span className="font-mono font-bold">{playerMetrics.onTimeRate}%</span>
            </div>
            <span className="lw-muted">·</span>
            <div>
              <span className="lw-muted">{t.comms.metrics.comms}: </span>
              <span className="font-mono font-bold">{playerMetrics.communication}%</span>
            </div>
          </div>

          <button
            onClick={() => setMobileContextOpen(true)}
            className="xl:hidden flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg lw-surface border border-[var(--border-subtle)] text-xs font-semibold"
          >
            <PanelRight className="w-3.5 h-3.5 text-[#168A8A]" />
            <span>
              {completedTasksCount}/{dailyTasks.length}
            </span>
          </button>

          <button
            onClick={resetWorkplaceComms}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg lw-surface border border-[var(--border-subtle)] hover:border-[#168A8A] text-xs font-medium lw-muted hover:text-[var(--text-primary)] transition-colors"
            title={t.roleplay.resetScenario}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.roleplay.resetScenario}</span>
          </button>
        </div>
      </div>

      {/* 3-Pane Messaging Workspace */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left Contacts Sidebar (Desktop) */}
        <aside className="hidden lg:flex w-72 xl:w-80 shrink-0 border-r border-[var(--border-subtle)] lw-panel flex-col min-h-0">
          {renderContactList()}
        </aside>

        {/* Center Main Conversation Thread */}
        <section className="flex-1 min-w-0 min-h-0 flex flex-col lw-app overflow-hidden">
          {/* Active Thread Header */}
          <div className="shrink-0 px-4 lg:px-5 py-3 lw-panel border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${AVATAR_TONES[persona.avatarTone]}`}
              >
                {persona.avatarInitials}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-sm font-bold truncate">{persona.name}</h2>
                  <span className="text-[11px] font-mono lw-muted tabular-nums">
                    {t.roleplay.trustScore}: {trustScore}/100
                  </span>
                </div>
                <div className="text-xs lw-muted truncate">
                  {isVi ? persona.jobTitleVi : persona.jobTitle} · {persona.company} ·{' '}
                  <span className="font-medium text-[#168A8A] dark:text-[#4AD1D1]">
                    {isVi ? persona.availabilityLabelVi : persona.availabilityLabel}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setProfileOpen((prev) => !prev)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                  profileOpen
                    ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                    : 'lw-surface border-[var(--border-subtle)] hover:border-[#168A8A]'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>{t.comms.profileScopeBtn}</span>
              </button>

              {persona.linkedBuildingId && (
                <button
                  onClick={() => handleJumpTo3D(persona.linkedBuildingId)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] lw-surface hover:border-[#168A8A] text-xs font-semibold transition-colors"
                >
                  <Compass className="w-3.5 h-3.5 text-[#168A8A]" />
                  <span className="hidden sm:inline">{t.comms.viewIn3dBtn}</span>
                </button>
              )}
            </div>
          </div>

          {/* Expandable Stakeholder Profile & Knowledge Boundaries */}
          {profileOpen && (
            <div className="shrink-0 lw-surface border-b border-[var(--border-subtle)] px-4 lg:px-5 py-3.5 max-h-64 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-lg lw-panel border border-[var(--border-subtle)] space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wide lw-muted">
                    {t.comms.personalityLabel} & {t.comms.styleLabel}
                  </div>
                  <div className="font-semibold">
                    {(isVi ? persona.personalityVi : persona.personality).join(' · ')}
                  </div>
                  <p className="text-[11px] lw-muted leading-relaxed">
                    {isVi ? persona.communicationStyleVi : persona.communicationStyle}
                  </p>
                  <div className="pt-1 border-t border-[var(--border-subtle)] text-[11px]">
                    <span className="font-semibold">{t.comms.goalsLabel}: </span>
                    <span className="lw-muted">
                      {(isVi ? persona.goalsVi : persona.goals).join('; ')}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-lg lw-panel border border-[var(--border-subtle)] space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-[#168A8A] dark:text-[#4AD1D1]">
                    {t.comms.knownInfoLabel}
                  </div>
                  <ul className="space-y-1 text-[11px] leading-snug">
                    {(isVi ? persona.knownInfoVi : persona.knownInfo).map((k, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <Check className="w-3 h-3 text-[#45A56A] mt-0.5 shrink-0" />
                        <span>{k}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded-lg lw-panel border border-[var(--border-subtle)] space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wide text-[#B86A14] dark:text-[#E99A43]">
                    {t.comms.limitsLabel}
                  </div>
                  <ul className="space-y-1 text-[11px] leading-snug lw-muted">
                    {(isVi ? persona.knowledgeLimitsVi : persona.knowledgeLimits).map((lim, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <ShieldAlert className="w-3 h-3 text-[#E99A43] mt-0.5 shrink-0" />
                        <span>{lim}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Message History Stream */}
          <div className="flex-1 min-h-0 overflow-y-auto px-4 lg:px-6 py-4 space-y-4">
            {messages.map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <div
                    key={msg.id}
                    className="max-w-2xl mx-auto p-3.5 rounded-xl lw-panel border border-[var(--border-subtle)] text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-bold">
                        <Layers className="w-3.5 h-3.5 text-[#168A8A]" />
                        <span>{msg.senderName}</span>
                        {msg.urgency === 'alert' && (
                          <span className="text-[10px] font-mono font-bold text-[#B86A14] dark:text-[#E99A43]">
                            {t.comms.alertTag}
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[10px] lw-muted tabular-nums">
                        {msg.shipmentId ? `${msg.shipmentId} · ` : ''}
                        {msg.timestamp}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed">
                      {isVi ? msg.textVi ?? msg.text : msg.text}
                    </p>
                  </div>
                );
              }

              const isPlayer = msg.sender === 'player';
              const isDocVerified =
                msg.attachment && verifiedDocuments.includes(msg.attachment.id);

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isPlayer ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 text-[11px] lw-muted mb-1 px-1">
                    <span className="font-semibold">{msg.senderName}</span>
                    {msg.urgency === 'urgent' && (
                      <span className="text-[10px] font-mono font-bold text-[#D9534D] dark:text-[#F28B86]">
                        {t.comms.urgentTag}
                      </span>
                    )}
                    <span className="font-mono text-[10px] tabular-nums">{msg.timestamp}</span>
                  </div>

                  <div
                    className={`max-w-2xl rounded-xl px-4 py-3 text-xs lg:text-[13px] leading-relaxed ${
                      isPlayer
                        ? 'bg-[#17232E] dark:bg-[#168A8A] text-white'
                        : 'lw-panel border border-[var(--border-subtle)]'
                    }`}
                  >
                    <p>{isVi ? msg.textVi ?? msg.text : msg.text}</p>

                    {msg.attachment && (
                      <button
                        onClick={() => setInspectedDoc(msg.attachment!)}
                        className="mt-2.5 w-full text-left p-2.5 rounded-lg lw-surface border border-[var(--border-subtle)] hover:border-[#168A8A] transition-colors flex items-center justify-between gap-3 text-[var(--text-primary)]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="w-4 h-4 text-[#168A8A] shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">
                              {isVi
                                ? msg.attachment.titleVi ?? msg.attachment.title
                                : msg.attachment.title}
                            </div>
                            <div className="text-[10px] lw-muted font-mono">
                              {msg.attachment.docType} · {msg.attachment.shipmentId}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-semibold flex items-center gap-1 shrink-0 ${
                            isDocVerified ? 'text-[#45A56A]' : 'text-[#168A8A] dark:text-[#4AD1D1]'
                          }`}
                        >
                          {isDocVerified ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{t.comms.verifiedDocBadge}</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>{t.comms.inspectDocBtn}</span>
                            </>
                          )}
                        </span>
                      </button>
                    )}
                  </div>

                  {msg.feedbackNote && (
                    <div
                      className={`mt-1.5 max-w-2xl rounded-lg border px-3 py-2 text-[11px] leading-snug ${
                        msg.feedbackNote.quality === 'optimal'
                          ? 'bg-[#45A56A]/10 border-[#45A56A]/40'
                          : msg.feedbackNote.quality === 'acceptable'
                          ? 'bg-[#E99A43]/12 border-[#E99A43]/45'
                          : 'bg-[#D9534D]/10 border-[#D9534D]/45'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-bold mb-0.5">
                        {msg.feedbackNote.quality === 'optimal' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#45A56A]" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 text-[#E99A43]" />
                        )}
                        <span>
                          {msg.feedbackNote.quality === 'optimal'
                            ? t.roleplay.qualityLabels.complete
                            : msg.feedbackNote.quality === 'acceptable'
                            ? t.roleplay.qualityLabels.partial
                            : t.roleplay.qualityLabels.risky}
                        </span>
                        {msg.feedbackNote.conceptTag && (
                          <span className="lw-muted font-normal">
                            · {isVi ? msg.feedbackNote.conceptTagVi ?? msg.feedbackNote.conceptTag : msg.feedbackNote.conceptTag}
                          </span>
                        )}
                      </div>
                      <p>
                        {isVi
                          ? msg.feedbackNote.textVi ?? msg.feedbackNote.text
                          : msg.feedbackNote.text}
                      </p>
                      {msg.feedbackNote.missingItems && msg.feedbackNote.missingItems.length > 0 && (
                        <div className="mt-1 font-semibold text-[#D9534D] dark:text-[#F28B86]">
                          {t.roleplay.missingLabel}: {msg.feedbackNote.missingItems.join(' · ')}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {isTypingReply && (
              <div className="flex items-center gap-2 text-xs lw-muted px-1">
                <span className="font-medium">{persona.name}</span>
                <span className="font-mono">...</span>
              </div>
            )}

            <div ref={threadEndRef} />
          </div>

          {/* Multi-Method Response Dock (Method A: Quick, Method B: Compose, Method C: Actions) */}
          <div className="shrink-0 lw-panel border-t border-[var(--border-subtle)] px-4 lg:px-5 py-3 space-y-2.5">
            {activeNode ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#168A8A] dark:text-[#4AD1D1]">
                    <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                    <span>{isVi ? activeNode.promptHintVi : activeNode.promptHint}</span>
                  </div>

                  {/* Reply Mode Tabs */}
                  <div className="flex items-center gap-1 p-0.5 rounded-lg lw-surface border border-[var(--border-subtle)] text-[11px]">
                    <button
                      onClick={() => setReplyMode('quick')}
                      className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                        replyMode === 'quick'
                          ? 'bg-[#17232E] text-white dark:bg-[#168A8A]'
                          : 'lw-muted hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {t.comms.modeQuick}
                    </button>
                    {activeNode.allowFreeText && (
                      <button
                        onClick={() => setReplyMode('write')}
                        className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                          replyMode === 'write'
                            ? 'bg-[#17232E] text-white dark:bg-[#168A8A]'
                            : 'lw-muted hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {t.comms.modeWrite}
                      </button>
                    )}
                    {activeNode.contextualActions && activeNode.contextualActions.length > 0 && (
                      <button
                        onClick={() => setReplyMode('action')}
                        className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                          replyMode === 'action'
                            ? 'bg-[#17232E] text-white dark:bg-[#168A8A]'
                            : 'lw-muted hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {t.comms.modeAction}
                      </button>
                    )}
                  </div>
                </div>

                {replyMode === 'quick' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-0.5">
                    {activeNode.options.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => handleSelectOption(opt)}
                        className="text-left p-2.5 rounded-lg lw-surface border border-[var(--border-subtle)] hover:border-[#168A8A] transition-colors space-y-0.5"
                      >
                        <div className="text-xs font-bold">
                          {isVi ? opt.labelVi : opt.label}
                        </div>
                        <div className="text-[11px] lw-muted line-clamp-2 leading-snug">
                          {isVi ? opt.messageTextVi : opt.messageText}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {replyMode === 'write' && activeNode.allowFreeText && (
                  <form onSubmit={handleSendFreeText} className="flex gap-2">
                    <input
                      value={freeText}
                      onChange={(e) => setFreeText(e.target.value)}
                      placeholder={
                        isVi
                          ? activeNode.freeTextPlaceholderVi
                          : activeNode.freeTextPlaceholder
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
                  </form>
                )}

                {replyMode === 'action' && activeNode.contextualActions && (
                  <div className="flex flex-wrap gap-2">
                    {activeNode.contextualActions.map((act) => (
                      <button
                        key={act.id}
                        onClick={() => handleExecuteAction(act)}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg lw-surface border border-[var(--border-subtle)] hover:border-[#168A8A] text-xs font-semibold transition-colors"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#168A8A]" />
                        <span>{isVi ? act.labelVi : act.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#45A56A] font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{t.comms.threadResolved}</span>
                  </span>
                  {nextPendingTask && (
                    <button
                      onClick={() => selectContact(nextPendingTask.contactId)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#17232E] dark:bg-[#168A8A] text-white text-xs font-semibold shrink-0"
                    >
                      <span>{STAKEHOLDER_PERSONAS[nextPendingTask.contactId].name}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {activeContactId !== 'system' && (
                  <form onSubmit={handleSendFreeText} className="flex gap-2">
                    <input
                      value={freeText}
                      onChange={(e) => setFreeText(e.target.value)}
                      placeholder={t.roleplay.customInputLabel}
                      className="flex-1 px-3 py-2 rounded-lg lw-input text-xs focus:outline-none focus:border-[#168A8A]"
                    />
                    <button
                      type="submit"
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#168A8A] text-white text-xs font-semibold hover:opacity-90 shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{t.roleplay.customSubmit}</span>
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Right Context Panel (Desktop XL) */}
        <aside className="hidden xl:flex w-80 shrink-0 border-l border-[var(--border-subtle)] lw-panel flex-col min-h-0 overflow-y-auto">
          {renderContextSidebar()}
        </aside>
      </div>

      {/* Mobile Left Contacts Drawer */}
      {mobileContactsOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex lg:hidden"
          onClick={() => setMobileContactsOpen(false)}
        >
          <div
            className="w-80 max-w-[85vw] h-full lw-panel border-r border-[var(--border-subtle)] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-3 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between">
              <span className="text-xs font-bold">{t.roleplay.selectPartner}</span>
              <button
                onClick={() => setMobileContactsOpen(false)}
                className="p-1 rounded-md lw-muted hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              {renderContactList(() => setMobileContactsOpen(false))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Right Context Drawer */}
      {mobileContextOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex justify-end xl:hidden"
          onClick={() => setMobileContextOpen(false)}
        >
          <div
            className="w-80 max-w-[88vw] h-full lw-panel border-l border-[var(--border-subtle)] flex flex-col overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-3 py-2.5 border-b border-[var(--border-subtle)] flex items-center justify-between sticky top-0 lw-panel z-10">
              <span className="text-xs font-bold">{t.comms.dailyTasksTitle}</span>
              <button
                onClick={() => setMobileContextOpen(false)}
                className="p-1 rounded-md lw-muted hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderContextSidebar(() => setMobileContextOpen(false))}
          </div>
        </div>
      )}

      {/* Trade Document Inspection Modal */}
      {inspectedDoc && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setInspectedDoc(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl lw-panel border border-[var(--border-subtle)] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 lw-surface border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-[#168A8A] shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">
                    {isVi ? inspectedDoc.titleVi ?? inspectedDoc.title : inspectedDoc.title}
                  </div>
                  <div className="text-[11px] font-mono lw-muted">
                    {inspectedDoc.docType} · {inspectedDoc.shipmentId}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setInspectedDoc(null)}
                className="p-1 rounded-md lw-muted hover:bg-[var(--bg-secondary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-2 max-h-[60vh] overflow-y-auto">
              <div className="rounded-lg border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                {inspectedDoc.fields.map((field) => (
                  <div
                    key={field.label}
                    className="px-3 py-2 flex items-start justify-between gap-4 text-xs"
                  >
                    <span className="lw-muted font-medium shrink-0">{field.label}</span>
                    <span className="font-mono font-semibold text-right">
                      {field.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-4 py-3 lw-surface border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
              {verifiedDocuments.includes(inspectedDoc.id) ? (
                <span className="text-xs font-semibold text-[#45A56A] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t.comms.verifiedDocBadge}</span>
                </span>
              ) : (
                <button
                  onClick={() => {
                    verifyDocument(
                      inspectedDoc.id,
                      isVi ? inspectedDoc.titleVi ?? inspectedDoc.title : inspectedDoc.title
                    );
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#168A8A] text-white text-xs font-semibold hover:opacity-90"
                >
                  <FileCheck2 className="w-3.5 h-3.5" />
                  <span>{t.comms.verifyDocBtn}</span>
                </button>
              )}

              <button
                onClick={() => setInspectedDoc(null)}
                className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] lw-panel text-xs font-semibold"
              >
                {t.world.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
