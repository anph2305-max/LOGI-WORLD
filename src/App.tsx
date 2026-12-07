/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Component, ErrorInfo, ReactNode, useEffect } from 'react';
import { useLogiStore } from './store/useLogiStore';
import { TopBar } from './components/TopBar';
import { WorldView } from './components/WorldView';
import { AcademyView } from './components/AcademyView';
import { MissionsView } from './components/MissionsView';
import { FlowLabView } from './components/FlowLabView';
import { RoleplayView } from './components/RoleplayView';
import { IncidentsView } from './components/IncidentsView';
import { ProgressView } from './components/ProgressView';
import { AppLanguage } from './types/logistics';

interface ErrorBoundaryProps {
  language: AppLanguage;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class AppErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected rendering error',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('LOGI WORLD ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      const isVi = this.props.language === 'vi';
      return (
        <div className="flex-1 flex items-center justify-center p-6 lw-app">
          <div className="max-w-md w-full lw-panel rounded-xl border p-6 text-center space-y-3 shadow-sm">
            <h2 className="text-lg font-bold">
              {isVi ? 'Đã xảy ra sự cố hiển thị' : 'View Rendering Interrupted'}
            </h2>
            <p className="text-xs lw-muted leading-relaxed">
              {isVi
                ? 'Một thành phần giao diện vừa gặp lỗi không mong muốn. Bạn có thể khôi phục chế độ xem mà không mất tiến độ.'
                : 'A UI module encountered an unexpected error. You can reset this view safely without losing progress.'}
            </p>
            <div className="text-[11px] font-mono lw-muted bg-[var(--bg-secondary)] px-3 py-2 rounded-lg break-words">
              {this.state.errorMessage}
            </div>
            <button
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="px-4 py-2 rounded-lg bg-[#168A8A] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              {isVi ? 'Khôi phục giao diện' : 'Recover View'}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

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

      <AppErrorBoundary language={language}>
        <main className="flex-1 flex flex-col min-h-0">
          {activeNav === 'world' && <WorldView />}
          {activeNav === 'academy' && <AcademyView />}
          {activeNav === 'missions' && <MissionsView />}
          {activeNav === 'flow_lab' && <FlowLabView />}
          {activeNav === 'roleplay' && <RoleplayView />}
          {activeNav === 'incidents' && <IncidentsView />}
          {activeNav === 'progress' && <ProgressView />}
        </main>
      </AppErrorBoundary>
    </div>
  );
}
