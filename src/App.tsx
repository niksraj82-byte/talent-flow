import { useState } from 'react';
import { CandidatesView } from './components/CandidatesView';
import { DashboardView } from './components/DashboardView';
import { PipelineView } from './components/PipelineView';
import { ReportsView } from './components/ReportsView';
import { RequisitionsView } from './components/RequisitionsView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { useTalentFlowStore } from './hooks/useTalentFlowStore';
import { NavSection } from './types/recruitment';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('Dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const {
    role,
    requisitions,
    candidates,
    setRole,
    resetSampleData,
    createRequisition,
    approveRequisition,
    addCandidate,
    advanceCandidate,
    rejectCandidate,
    saveInterviewFeedback,
    respondToOffer,
  } = useTalentFlowStore();

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeSection={activeSection}
          role={role}
          onChangeRole={setRole}
          onResetSampleData={resetSampleData}
          onOpenMobileNav={() => setMobileNavOpen(true)}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {activeSection === 'Dashboard' && (
            <DashboardView
              requisitions={requisitions}
              candidates={candidates}
              role={role}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'Requisitions' && (
            <RequisitionsView
              requisitions={requisitions}
              candidates={candidates}
              role={role}
              onCreateRequisition={createRequisition}
              onApproveRequisition={approveRequisition}
            />
          )}

          {activeSection === 'Candidates' && (
            <CandidatesView
              requisitions={requisitions}
              candidates={candidates}
              onAddCandidate={addCandidate}
              onAdvanceCandidate={advanceCandidate}
              onRejectCandidate={rejectCandidate}
              onSaveInterviewFeedback={saveInterviewFeedback}
              onRespondToOffer={respondToOffer}
            />
          )}

          {activeSection === 'Pipeline' && (
            <PipelineView
              requisitions={requisitions}
              candidates={candidates}
              onAdvanceCandidate={advanceCandidate}
              onRejectCandidate={rejectCandidate}
              onSaveInterviewFeedback={saveInterviewFeedback}
              onRespondToOffer={respondToOffer}
            />
          )}

          {activeSection === 'Reports' && (
            <ReportsView requisitions={requisitions} candidates={candidates} />
          )}
        </main>
      </div>
    </div>
  );
}
