import React, { useEffect, useState } from 'react';
import { Menu, Plus, FolderKanban, Database } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { ProblemDiscoveryForm } from './ProblemDiscoveryForm';
import { ProblemReportView } from './ProblemReportView';
import { Button } from '../ui/Button';
import type {
  GenesisProject,
  ProblemDiscoveryInput,
  ProblemReport,
  WorkspaceState,
} from '../../types/problemDetective';
import { analyzeProblemInput } from '../../utils/problemAnalyzer';
import {
  getInitialWorkspaceState,
  saveWorkspaceState,
} from '../../utils/workspaceStorage';

interface WorkspaceDashboardProps {
  onExitWorkspace: () => void;
}

export const WorkspaceDashboard: React.FC<WorkspaceDashboardProps> = ({
  onExitWorkspace,
}) => {
  const [workspace, setWorkspace] = useState<WorkspaceState>(() =>
    getInitialWorkspaceState()
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    saveWorkspaceState(workspace);
  }, [workspace]);

  const activeProject =
    workspace.projects.find((p) => p.id === workspace.activeProjectId) ??
    workspace.projects[0];

  const activeReport =
    workspace.reports.find((r) => r.id === workspace.activeReportId) ?? null;

  const projectReports = workspace.reports.filter(
    (r) => r.projectId === activeProject.id
  );

  const handleCreateProject = (name: string) => {
    const newProject: GenesisProject = {
      id: `proj-${Date.now().toString(36)}`,
      name,
      description: 'Problem Detective investigation project.',
      createdAt: new Date().toISOString(),
    };
    setWorkspace((prev) => ({
      ...prev,
      projects: [...prev.projects, newProject],
      activeProjectId: newProject.id,
      activeReportId: null,
    }));
  };

  const handleSelectProject = (projectId: string) => {
    const firstReportInProject = workspace.reports.find(
      (r) => r.projectId === projectId
    );
    setWorkspace((prev) => ({
      ...prev,
      activeProjectId: projectId,
      activeReportId: firstReportInProject?.id ?? null,
    }));
  };

  const handleSubmitDiscovery = (input: ProblemDiscoveryInput) => {
    const existingIds = new Set(workspace.reports.map((r) => r.id));
    const report = analyzeProblemInput(input, {
      projectId: activeProject.id,
      existingIds,
    });

    setWorkspace((prev) => ({
      ...prev,
      reports: [report, ...prev.reports],
      activeReportId: report.id,
    }));
  };

  const handleSaveReport = (updated: ProblemReport) => {
    setWorkspace((prev) => ({
      ...prev,
      activeProjectId: updated.projectId,
      reports: prev.reports.map((r) => (r.id === updated.id ? updated : r)),
    }));
  };

  const handleDeleteReport = (reportId: string) => {
    setWorkspace((prev) => {
      const remaining = prev.reports.filter((r) => r.id !== reportId);
      const nextInProject = remaining.find(
        (r) => r.projectId === prev.activeProjectId
      );
      return {
        ...prev,
        reports: remaining,
        activeReportId: nextInProject?.id ?? null,
      };
    });
  };

  return (
    <div className="min-h-screen bg-[#06060A] text-[#F4F4F6] flex">
      <Sidebar
        projects={workspace.projects}
        reports={workspace.reports}
        activeProjectId={activeProject.id}
        activeReportId={workspace.activeReportId}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onSelectProject={handleSelectProject}
        onCreateProject={handleCreateProject}
        onSelectReport={(reportId) =>
          setWorkspace((prev) => ({ ...prev, activeReportId: reportId }))
        }
        onNewInvestigation={() =>
          setWorkspace((prev) => ({ ...prev, activeReportId: null }))
        }
        onExitWorkspace={onExitWorkspace}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Header */}
        <header className="h-16 px-4 sm:px-8 border-b border-white/[0.08] bg-[#06060A]/90 backdrop-blur-xl sticky top-0 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open workspace navigation"
              className="lg:hidden p-2 rounded-lg text-zinc-300 hover:text-white hover:bg-white/[0.06] border border-white/10 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <FolderKanban className="w-4 h-4 text-blue-400 shrink-0" />
              <span className="font-medium text-white truncate">
                {activeProject.name}
              </span>
              <span className="text-zinc-600">/</span>
              <span className="text-zinc-400 font-mono text-xs truncate">
                {activeReport ? activeReport.id : 'New Investigation'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-mono text-zinc-400 px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.07]">
              <Database className="w-3 h-3 text-emerald-400" />
              {projectReports.length}{' '}
              {projectReports.length === 1 ? 'report' : 'reports'} saved locally
            </span>
            {activeReport && (
              <Button
                variant="primary"
                size="sm"
                onClick={() =>
                  setWorkspace((prev) => ({ ...prev, activeReportId: null }))
                }
              >
                <Plus className="w-3.5 h-3.5" />
                New Problem
              </Button>
            )}
          </div>
        </header>

        {/* Scrollable Workspace Canvas */}
        <main className="flex-1 p-4 sm:p-8 lg:p-10 bg-grid-subtle">
          {activeReport ? (
            <ProblemReportView
              report={activeReport}
              projects={workspace.projects}
              onSaveReport={handleSaveReport}
              onDeleteReport={handleDeleteReport}
              onNewInvestigation={() =>
                setWorkspace((prev) => ({ ...prev, activeReportId: null }))
              }
            />
          ) : (
            <ProblemDiscoveryForm
              projectName={activeProject.name}
              onSubmit={handleSubmitDiscovery}
            />
          )}
        </main>
      </div>
    </div>
  );
};
