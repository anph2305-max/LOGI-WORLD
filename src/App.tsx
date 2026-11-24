/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { useLogiStore } from './store/useLogiStore';
import { TopBar } from './components/TopBar';
import { WorldView } from './components/WorldView';
import { AcademyView } from './components/AcademyView';
import { MissionsView } from './components/MissionsView';
import { FlowLabView } from './components/FlowLabView';
import { RoleplayView } from './components/RoleplayView';
import { IncidentsView } from './components/IncidentsView';
import { ProgressView } from './components/ProgressView';

export default function App() {
  const activeNav = useLogiStore((s) => s.activeNav);
  const themeMode = useLogiStore((s) => s.themeMode);
  const language = useLogiStore((s) => s.language);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const isDark = themeMode === 'dark' || (themeMode === 'system' && media.matches);
      document.documentElement.classList.toggle('dark', isDark);
      document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    };
    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [themeMode]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <div className="h-[100dvh] min-h-0 w-full lw-app flex flex-col overflow-hidden font-sans selection:bg-[#168A8A]/20">
      <TopBar />

      <main className="flex-1 flex flex-col min-h-0">
        {activeNav === 'world' && <WorldView />}
        {activeNav === 'academy' && <AcademyView />}
        {activeNav === 'missions' && <MissionsView />}
        {activeNav === 'flow_lab' && <FlowLabView />}
        {activeNav === 'roleplay' && <RoleplayView />}
        {activeNav === 'incidents' && <IncidentsView />}
        {activeNav === 'progress' && <ProgressView />}
      </main>
    </div>
  );
}
