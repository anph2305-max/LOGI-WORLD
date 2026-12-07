import React, { useMemo, useState } from 'react';
import {
  Award,
  Bell,
  Compass,
  Globe,
  Monitor,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { KNOWLEDGE_NODES } from '../data/academyData';
import { WORLD_BUILDINGS } from '../data/worldBuildings';
import { getLevelForXp, useLogiStore } from '../store/useLogiStore';
import {
  LEVEL_TITLES_VI,
  getBuildingDistrict,
  getBuildingName,
  useI18n,
} from '../i18n/translations';
import { NavSection, ThemeMode } from '../types/logistics';

const NAV_IDS: NavSection[] = [
  'world',
  'academy',
  'missions',
  'flow_lab',
  'roleplay',
  'incidents',
  'progress',
];

export const TopBar: React.FC = () => {
  const activeNav = useLogiStore((s) => s.activeNav);
  const setActiveNav = useLogiStore((s) => s.setActiveNav);
  const selectBuilding = useLogiStore((s) => s.selectBuilding);
  const openKnowledgeTopic = useLogiStore((s) => s.openKnowledgeTopic);
  const notifications = useLogiStore((s) => s.notifications);
  const markNotificationsRead = useLogiStore((s) => s.markNotificationsRead);
  const conversations = useLogiStore((s) => s.conversations);
  const xp = useLogiStore((s) => s.xp);
  const themeMode = useLogiStore((s) => s.themeMode);
  const setThemeMode = useLogiStore((s) => s.setThemeMode);
  const setLanguage = useLogiStore((s) => s.setLanguage);

  const { language, t } = useI18n();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const unreadCommsCount = useMemo(
    () =>
      Object.values(conversations).reduce(
        (sum, list) => sum + list.filter((m) => !m.read).length,
        0
      ),
    [conversations]
  );
  const { current: levelInfo } = getLevelForXp(xp);
  const displayLevelTitle =
    language === 'vi'
      ? LEVEL_TITLES_VI[levelInfo.level] ?? levelInfo.title
      : levelInfo.title;

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const buildings = WORLD_BUILDINGS.filter((b) => {
      const viName = getBuildingName(b.id, 'vi', b.name).toLowerCase();
      const viDist = getBuildingDistrict(b.id, 'vi', b.districtLabel).toLowerCase();
      return (
        !q ||
        b.name.toLowerCase().includes(q) ||
        viName.includes(q) ||
        b.districtLabel.toLowerCase().includes(q) ||
        viDist.includes(q) ||
        b.functionSummary.toLowerCase().includes(q)
      );
    }).slice(0, 6);

    const topics = KNOWLEDGE_NODES.filter(
      (k) =>
        !q ||
        k.title.toLowerCase().includes(q) ||
        k.category.toLowerCase().includes(q) ||
        k.definition.toLowerCase().includes(q)
    ).slice(0, 5);
    return { buildings, topics };
  }, [query]);

  const themeOptions: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { id: 'light', label: t.topBar.themeLight, icon: <Sun className="w-3.5 h-3.5" /> },
    { id: 'dark', label: t.topBar.themeDark, icon: <Moon className="w-3.5 h-3.5" /> },
    { id: 'system', label: t.topBar.themeSystem, icon: <Monitor className="w-3.5 h-3.5" /> },
  ];

  return (
    <>
      <header className="relative z-30 h-14 w-full lw-panel border-b border-[var(--border-subtle)] px-3 lg:px-5 flex items-center justify-between gap-3 shrink-0">
        {/* Brand */}
        <button
          onClick={() => setActiveNav('world')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#168A8A] rounded-md px-1 py-0.5"
        >
          <span className="w-8 h-8 rounded-lg bg-[#17232E] dark:bg-[#168A8A] flex items-center justify-center text-[#E99A43] dark:text-white shadow-xs">
            <Compass className="w-4 h-4" />
          </span>
          <div className="leading-none">
            <span className="text-sm lg:text-base font-bold tracking-tight block">
              LOGI WORLD
            </span>
            <span className="hidden xl:block text-[10px] lw-muted font-medium mt-0.5">
              {t.brandSubtitle}
            </span>
          </div>
        </button>

        {/* Primary Navigation */}
        <nav
          aria-label="Primary sections"
          className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1"
        >
          {NAV_IDS.map((id) => {
            const active = activeNav === id;
            const showCommsBadge = id === 'roleplay' && unreadCommsCount > 0;
            return (
              <button
                key={id}
                onClick={() => setActiveNav(id)}
                className={`relative flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 text-xs lg:text-[13px] font-medium whitespace-nowrap shrink-0 rounded-md transition-colors ${
                  active
                    ? 'bg-[#168A8A]/12 text-[#168A8A] dark:text-[#4AD1D1] font-semibold'
                    : 'lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                }`}
              >
                <span>{t.nav[id]}</span>
                {showCommsBadge && (
                  <span className="min-w-[16px] h-4 px-1 rounded-full bg-[#E99A43] text-[#17232E] text-[10px] font-mono font-bold tabular-nums flex items-center justify-center">
                    {unreadCommsCount}
                  </span>
                )}
                {active && (
                  <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#168A8A] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Utilities: Theme, Language, Search, Notifications, User Profile */}
        <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
          {/* Theme Mode Switcher (Light / Dark / System) */}
          <div
            role="group"
            aria-label={t.topBar.themeTooltip}
            title={t.topBar.themeTooltip}
            className="hidden sm:flex items-center p-0.5 rounded-lg lw-surface border border-[var(--border-subtle)]"
          >
            {themeOptions.map((opt) => {
              const isActive = themeMode === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => setThemeMode(opt.id)}
                  title={opt.label}
                  aria-label={opt.label}
                  className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#17232E] text-white dark:bg-[#168A8A]'
                      : 'lw-muted hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.icon}
                  <span className="hidden 2xl:inline">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Language Switcher (VI / EN) */}
          <button
            onClick={() => setLanguage(language === 'vi' ? 'en' : 'vi')}
            title={t.topBar.langTooltip}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] lw-surface text-xs font-semibold hover:border-[#168A8A] transition-colors whitespace-nowrap shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-[#168A8A]" />
            <span>{language.toUpperCase()}</span>
          </button>

          {/* Global Search */}
          <button
            onClick={() => {
              setSearchOpen(true);
              setNotifOpen(false);
            }}
            aria-label={t.topBar.searchPlaceholder}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] lw-surface text-xs lw-muted hover:border-[#168A8A] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">{language === 'vi' ? 'Tìm kiếm' : 'Search'}</span>
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => {
                setNotifOpen((v) => !v);
                if (!notifOpen) markNotificationsRead();
              }}
              aria-label={t.topBar.notifications}
              className="relative p-1.5 rounded-lg border border-[var(--border-subtle)] lw-surface lw-muted hover:text-[var(--text-primary)] hover:border-[#168A8A] transition-colors"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#E99A43] text-[#17232E] text-[10px] font-mono font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl lw-panel shadow-xl p-3 z-50">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--border-subtle)]">
                  <span className="text-xs font-semibold">{t.topBar.notifications}</span>
                  <button
                    onClick={() => setNotifOpen(false)}
                    className="text-xs lw-muted hover:text-[var(--text-primary)]"
                  >
                    {t.world.close}
                  </button>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="p-2.5 rounded-lg lw-surface border border-[var(--border-subtle)]"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>{n.title}</span>
                        <span className="font-mono text-[10px] lw-muted">{n.time}</span>
                      </div>
                      <p className="mt-0.5 text-xs lw-muted leading-snug">{n.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Rank & XP Pill */}
          <button
            onClick={() => setActiveNav('progress')}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#17232E] dark:bg-[#263746] text-white hover:bg-[#263746] dark:hover:bg-[#344552] transition-colors whitespace-nowrap shrink-0 border border-white/10"
          >
            <Award className="w-3.5 h-3.5 text-[#E99A43]" />
            <span className="text-xs font-medium hidden lg:inline">{displayLevelTitle}</span>
            <span className="text-xs font-mono text-[#E99A43] tabular-nums font-semibold">
              {xp} XP
            </span>
          </button>
        </div>
      </header>

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-start justify-center pt-20 px-4"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-xl lw-panel shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
              <Search className="w-4 h-4 lw-muted" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.topBar.searchPlaceholder}
                className="flex-1 text-sm bg-transparent focus:outline-none placeholder:text-[var(--text-secondary)]"
              />
              <button
                onClick={() => setSearchOpen(false)}
                className="p-1 rounded-md lw-muted hover:bg-[var(--bg-secondary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 max-h-96 overflow-y-auto space-y-4">
              <div>
                <div className="text-xs font-semibold lw-muted mb-2">
                  {t.world.viewHeading}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {searchResults.buildings.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => {
                        setActiveNav('world');
                        selectBuilding(b.id, true);
                        setSearchOpen(false);
                      }}
                      className="text-left p-2.5 rounded-lg border border-[var(--border-subtle)] hover:border-[#168A8A] hover:bg-[#168A8A]/10 transition-colors"
                    >
                      <div className="text-xs font-semibold">
                        {getBuildingName(b.id, language, b.name)}
                      </div>
                      <div className="text-[11px] lw-muted">
                        {getBuildingDistrict(b.id, language, b.districtLabel)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold lw-muted mb-2">
                  {t.nav.academy}
                </div>
                <div className="space-y-1.5">
                  {searchResults.topics.map((k) => (
                    <button
                      key={k.id}
                      onClick={() => {
                        openKnowledgeTopic(k.id);
                        setSearchOpen(false);
                      }}
                      className="w-full text-left p-2.5 rounded-lg border border-[var(--border-subtle)] hover:border-[#168A8A] hover:bg-[var(--bg-secondary)] transition-colors"
                    >
                      <div className="text-xs font-semibold">{k.title}</div>
                      <div className="text-[11px] lw-muted">{k.category}</div>
                    </button>
                  ))}
                </div>
              </div>
              {searchResults.buildings.length === 0 && searchResults.topics.length === 0 && (
                <p className="text-xs lw-muted text-center py-4">
                  {t.topBar.noResults} "{query}"
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
