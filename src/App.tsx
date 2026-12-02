import React, { useRef, useState } from 'react';
import { LanguageProvider, useI18n } from './i18n/context';
import { LABS } from './data/resume';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { TaglineReveal } from './components/TaglineReveal';
import { LabSection } from './components/LabSection';
import { KStylerDemo } from './components/demos/KStylerDemo';
import { PandaExpressDemo } from './components/demos/PandaExpressDemo';
import { LinkCVDemo } from './components/demos/LinkCVDemo';
import { ClashForgeDemo } from './components/demos/ClashForgeDemo';
import { MaerskDemo } from './components/demos/MaerskDemo';
import { IHerbDemo } from './components/demos/IHerbDemo';
import { LeanCloudDemo } from './components/demos/LeanCloudDemo';
import { IndependentWorksSection } from './components/IndependentWorksSection';
import { EarlyTimelineDemo } from './components/demos/EarlyTimelineDemo';
import { ClassicResumeModal } from './components/ClassicResumeModal';
import { Footer } from './components/Footer';
import { Toast } from './components/Toast';
import { LiveChatWidget } from './components/LiveChatWidget';

const AppShell: React.FC = () => {
  const { locale } = useI18n();
  const [classicOpen, setClassicOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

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
    <div className="app-shell min-h-screen bg-[#141415] text-[#EDEDED]">
      <Navbar onOpenClassicResume={() => setClassicOpen(true)} />

      <main id="main-content" className="no-print">
        <Hero
          onCopy={handleCopy}
          onOpenClassicResume={() => setClassicOpen(true)}
        />

        <TaglineReveal />

        <LabSection lab={LABS[0]}>
          <KStylerDemo />
        </LabSection>

        <LabSection lab={LABS[1]}>
          <PandaExpressDemo />
        </LabSection>

        <LabSection lab={LABS[2]}>
          <LinkCVDemo />
        </LabSection>

        <LabSection lab={LABS[3]}>
          <ClashForgeDemo />
        </LabSection>

        <LabSection lab={LABS[4]}>
          <MaerskDemo />
        </LabSection>

        <LabSection lab={LABS[5]}>
          <IHerbDemo />
        </LabSection>

        <LabSection lab={LABS[6]}>
          <LeanCloudDemo />
        </LabSection>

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
    <LanguageProvider>
      <AppShell />
    </LanguageProvider>
  );
}
