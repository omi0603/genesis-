import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { ProblemDetectiveSection } from './components/ProblemDetectiveSection';
import { RequirementDNASection } from './components/RequirementDNASection';
import { CounterfactualBuilderSection } from './components/CounterfactualBuilderSection';
import { ApplicationBuilderSection } from './components/ApplicationBuilderSection';
import { ImpactMonitorSection } from './components/ImpactMonitorSection';
import { CTASection } from './components/CTASection';
import { Footer } from './components/Footer';
import { WorkspaceDashboard } from './components/workspace/WorkspaceDashboard';

export const App: React.FC = () => {
  const [inWorkspace, setInWorkspace] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash === '#workspace';
  });

  useEffect(() => {
    const handleHashChange = () => {
      setInWorkspace(window.location.hash === '#workspace');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const openWorkspace = () => {
    if (typeof window !== 'undefined') {
      window.location.hash = 'workspace';
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setInWorkspace(true);
  };

  const exitWorkspace = () => {
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setInWorkspace(false);
  };

  const handleExplorePlatform = () => {
    const target = document.getElementById('how-it-works');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (inWorkspace) {
    return <WorkspaceDashboard onExitWorkspace={exitWorkspace} />;
  }

  return (
    <div className="min-h-screen bg-[#06060A] text-[#F4F4F6] flex flex-col">
      <Navbar
        onStartBuilding={openWorkspace}
        onExplorePlatform={handleExplorePlatform}
      />

      <main className="flex-1">
        <HeroSection
          onStartBuilding={openWorkspace}
          onExplorePlatform={handleExplorePlatform}
        />
        <HowItWorksSection />
        <ProblemDetectiveSection />
        <RequirementDNASection />
        <CounterfactualBuilderSection />
        <ApplicationBuilderSection />
        <ImpactMonitorSection />
        <CTASection
          onStartBuilding={openWorkspace}
          onExplorePlatform={handleExplorePlatform}
        />
      </main>

      <Footer onStartBuilding={openWorkspace} />
    </div>
  );
};

export default App;
