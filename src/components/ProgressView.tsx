import React from 'react';
import { Award, CheckCircle2, Handshake, History, TrendingUp } from 'lucide-react';
import { LEVEL_TITLES_VI, useI18n } from '../i18n/translations';
import { USER_LEVELS, getLevelForXp, useLogiStore } from '../store/useLogiStore';

const SKILL_VI: Record<string, string> = {
  'Supply Chain Fundamentals': 'Nền tảng Chuỗi cung ứng',
  'Warehouse Operations': 'Quản trị Kho vận (WMS)',
  'Freight & Transportation': 'Vận tải & Giao nhận',
  'International Trade': 'Thương mại & Incoterms',
  'Customs & Compliance': 'Hải quan & Tuân thủ',
  Documentation: 'Chứng từ Xuất Nhập khẩu',
  'Risk Management': 'Quản trị Rủi ro',
  'Supply Chain Optimization': 'Tối ưu Chuỗi cung ứng',
};

const STAKEHOLDER_VI: Record<string, string> = {
  'Freight Forwarder': 'Đại lý Giao nhận (Forwarder)',
  'Shipping Line': 'Hãng tàu Viễn dương',
  Buyer: 'Nhà Nhập khẩu (Buyer)',
  Seller: 'Nhà Xuất khẩu (Seller)',
  'Customs Broker': 'Đại lý Khai thuê Hải quan',
  'Customs Officer': 'Công chức Hải quan',
  'Warehouse Operator': 'Vận hành Kho (Warehouse)',
  'Trucking Company': 'Nhà xe Container (Trucking)',
  Bank: 'Ngân hàng Tài trợ L/C',
  'Insurance Provider': 'Công ty Bảo hiểm Hàng hóa',
};

export const ProgressView: React.FC = () => {
  const { t, isVi } = useI18n();
  const xp = useLogiStore((s) => s.xp);
  const skills = useLogiStore((s) => s.skills);
  const achievements = useLogiStore((s) => s.achievements);
  const history = useLogiStore((s) => s.history);
  const completedIds = useLogiStore((s) => s.completedIds);
  const stakeholderRelationships = useLogiStore((s) => s.stakeholderRelationships);

  const { current, next } = getLevelForXp(xp);
  const levelPct = next
    ? Math.min(100, Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100))
    : 100;

  const currentTitle = isVi ? LEVEL_TITLES_VI[current.level] ?? current.title : current.title;
  const nextTitle = next
    ? isVi
      ? LEVEL_TITLES_VI[next.level] ?? next.title
      : next.title
    : null;

  return (
    <div className="flex-1 overflow-y-auto lw-app p-4 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Level Header Card */}
        <div className="lw-panel rounded-xl border p-6 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="text-xs font-medium text-[#168A8A] dark:text-[#4AD1D1]">
              {t.progress.currentLevel} · {t.topBar.levelPrefix} {current.level} / {USER_LEVELS.length}
            </div>
            <h1 className="text-2xl font-bold">{currentTitle}</h1>
            <p className="text-xs lw-muted max-w-xl">{t.progress.subtitle}</p>
          </div>

          <div className="min-w-[260px] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-bold tabular-nums">{xp} XP</span>
              <span className="lw-muted">
                {next
                  ? isVi
                    ? `Còn ${next.minXp - xp} XP lên ${nextTitle}`
                    : `${next.minXp - xp} XP to ${nextTitle}`
                  : isVi
                  ? 'Đã đạt cấp bậc cao nhất'
                  : 'Max Rank Achieved'}
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full lw-surface overflow-hidden">
              <div
                className="h-full bg-[#168A8A] transition-all duration-300"
                style={{ width: `${levelPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* 8 Skill Categories + Achievements */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 lw-panel rounded-xl border p-6 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[var(--border-subtle)]">
              <TrendingUp className="w-4 h-4 text-[#168A8A]" />
              <h2 className="text-base font-bold">{t.progress.skillsMatrix}</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.entries(skills).map(([skillName, val]) => (
                <div key={skillName} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">
                      {isVi ? SKILL_VI[skillName] ?? skillName : skillName}
                    </span>
                    <span className="font-mono text-[#168A8A] dark:text-[#4AD1D1] tabular-nums">
                      {val}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full lw-surface overflow-hidden">
                    <div
                      className="h-full bg-[#168A8A] transition-all duration-300"
                      style={{ width: `${val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 lw-panel rounded-xl border p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#E99A43]" />
                <h2 className="text-base font-bold">{t.progress.achievementsTitle}</h2>
              </div>
              <span className="font-mono text-xs lw-muted tabular-nums">
                {completedIds.length} {isVi ? 'đã hoàn thành' : 'Completed'}
              </span>
            </div>
            <div className="space-y-2">
              {achievements.map((ach) => (
                <div
                  key={ach}
                  className="flex items-center gap-2.5 p-3 rounded-lg lw-surface border text-xs font-semibold"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#45A56A] shrink-0" />
                  <span>{ach}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Stakeholder Relationship Index (10 Counterparties) */}
        <div className="lw-panel rounded-xl border p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2">
              <Handshake className="w-4 h-4 text-[#168A8A]" />
              <h2 className="text-base font-bold">{t.progress.relationshipsTitle}</h2>
            </div>
            <span className="text-xs lw-muted">
              {isVi
                ? 'Thay đổi trực tiếp qua Nhập vai & Xử lý Sự cố'
                : 'Updated dynamically by Roleplay & Incident decisions'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {Object.entries(stakeholderRelationships).map(([role, score]) => {
              const barColor =
                score >= 75
                  ? 'bg-[#45A56A]'
                  : score >= 55
                  ? 'bg-[#E99A43]'
                  : 'bg-[#D9534D]';
              return (
                <div key={role} className="p-3 rounded-lg lw-surface border space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold truncate" title={role}>
                      {isVi ? STAKEHOLDER_VI[role] ?? role : role}
                    </span>
                    <span className="font-mono font-bold tabular-nums shrink-0">
                      {score}/100
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full lw-panel overflow-hidden">
                    <div
                      className={`h-full ${barColor} transition-all duration-300`}
                      style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Career Ladder & Learning History */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 lw-panel rounded-xl border p-6 space-y-3">
            <h2 className="text-base font-bold pb-2 border-b border-[var(--border-subtle)]">
              {isVi ? 'Lộ trình Thăng tiến Nghề nghiệp' : 'Career Level Ladder'}
            </h2>
            <div className="space-y-2">
              {USER_LEVELS.map((lvl) => {
                const unlocked = xp >= lvl.minXp;
                const isCurrent = lvl.level === current.level;
                const lvlTitle = isVi ? LEVEL_TITLES_VI[lvl.level] ?? lvl.title : lvl.title;
                return (
                  <div
                    key={lvl.level}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs ${
                      isCurrent
                        ? 'bg-[#17232E] text-white font-semibold dark:bg-[#168A8A]'
                        : unlocked
                        ? 'bg-[#168A8A]/14 font-medium'
                        : 'lw-surface lw-muted opacity-75'
                    }`}
                  >
                    <span>
                      {lvl.level}. {lvlTitle}
                    </span>
                    <span className="font-mono tabular-nums">{lvl.minXp} XP</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 lw-panel rounded-xl border p-6 space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-[var(--border-subtle)]">
              <History className="w-4 h-4 text-[#168A8A]" />
              <h2 className="text-base font-bold">{t.progress.historyTitle}</h2>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 p-3 rounded-lg lw-surface border text-xs"
                >
                  <div>
                    <div className="font-semibold">{item.action}</div>
                    <div className="lw-muted mt-0.5">
                      {item.category} · {item.timestamp}
                    </div>
                  </div>
                  <span className="font-mono font-bold text-[#168A8A] dark:text-[#4AD1D1] tabular-nums shrink-0">
                    +{item.xpEarned} XP
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
