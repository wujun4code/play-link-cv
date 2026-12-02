import React, { useEffect, useRef, useState } from 'react';
import { LanguageProvider, useI18n } from './i18n/context';
import { ThemeProvider } from './theme/context';
import { LABS } from './data/resume';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { WorkbenchStage } from './components/WorkbenchStage';
import { TaglineReveal } from './components/TaglineReveal';
import { IndependentWorksSection } from './components/IndependentWorksSection';
import { EarlyTimelineDemo } from './components/demos/EarlyTimelineDemo';
import { ClassicResumeModal } from './components/ClassicResumeModal';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { LiveChatWidget } from './components/LiveChatWidget';

const AppShell: React.FC = () => {
  const { locale } = useI18n();
  const [classicOpen, setClassicOpen] = useState(false);
  const [activeLabId, setActiveLabId] = useState<string>(LABS[0].id);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (LABS.some((l) => l.id === hash)) {
        setActiveLabId(hash);
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = value;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setToastMsg(
      locale === 'zh' ? `已复制${label}：${value}` : `Copied ${label}: ${value}`,
    );
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2400);
  };

  return (
    <div className="app-shell min-h-screen bg-[var(--surface-page)] text-[var(--text-primary)] transition-colors duration-200">
      <Navbar
        onOpenClassicResume={() => setClassicOpen(true)}
        onSelectLab={(labId) => setActiveLabId(labId)}
      />

      <main id="main-content" className="no-print">
        <Hero
          onCopy={handleCopy}
          onOpenClassicResume={() => setClassicOpen(true)}
        />

        <WorkbenchStage
          activeLabId={activeLabId}
          onSelectLab={(labId) => setActiveLabId(labId)}
        />

        <TaglineReveal />

        <IndependentWorksSection />

        <EarlyTimelineDemo />
      </main>

      <Footer
        onCopy={handleCopy}
        onOpenClassicResume={() => setClassicOpen(true)}
      />

      <ClassicResumeModal open={classicOpen} onClose={() => setClassicOpen(false)} />
      <LiveChatWidget />
      <Toast message={toastMsg} />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AppShell />
      </LanguageProvider>
    </ThemeProvider>
  );
}
