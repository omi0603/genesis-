import React, { useState } from 'react';
import {
  Search,
  Dna,
  GitBranch,
  Cpu,
  Activity,
  Plus,
  FolderKanban,
  ArrowLeft,
  FileText,
  X,
  Check,
} from 'lucide-react';
import type {
  GenesisProject,
  ProblemReport,
  WorkspaceModule,
} from '../../types/problemDetective';

interface SidebarProps {
  projects: GenesisProject[];
  reports: ProblemReport[];
  requirementCount: number;
  activeModule: WorkspaceModule;
  activeProjectId: string;
  activeReportId: string | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectModule: (module: WorkspaceModule) => void;
  onSelectProject: (projectId: string) => void;
  onCreateProject: (name: string) => void;
  onSelectReport: (reportId: string) => void;
  onNewInvestigation: () => void;
  onExitWorkspace: () => void;
}

const UPCOMING_MODULES = [
  { label: 'Counterfactual Builder', icon: GitBranch },
  { label: 'Application Builder', icon: Cpu },
  { label: 'Impact Monitor', icon: Activity },
];

export const Sidebar: React.FC<SidebarProps> = ({
  projects,
  reports,
  requirementCount,
  activeModule,
  activeProjectId,
  activeReportId,
  mobileOpen,
  onCloseMobile,
  onSelectModule,
  onSelectProject,
  onCreateProject,
  onSelectReport,
  onNewInvestigation,
  onExitWorkspace,
}) => {
  const [creatingProject, setCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  const projectReports = reports.filter((r) => r.projectId === activeProjectId);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newProjectName.trim();
    if (!trimmed) return;
    onCreateProject(trimmed);
    setNewProjectName('');
    setCreatingProject(false);
  };

  const readinessDotColor = (readiness: ProblemReport['readiness']) => {
    switch (readiness) {
      case 'Independently Corroborated':
        return 'bg-emerald-400';
      case 'Partially Corroborated':
        return 'bg-blue-400';
      case 'User-Reported Signal':
        return 'bg-violet-400';
      default:
        return 'bg-amber-400';
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#08080E] border-r border-white/[0.08] w-72 select-none">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/[0.08] shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500/25 via-indigo-500/20 to-blue-500/25 border border-white/15 flex items-center justify-center">
            <span className="w-2 h-2 rounded-full bg-violet-400" />
          </span>
          <div>
            <div className="text-xs font-semibold tracking-[0.14em] text-white uppercase">
              Project <span className="text-violet-300">Genesis</span>
            </div>
            <div className="text-[10px] font-mono text-zinc-500">Workspace v0.1</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Modules */}
        <div className="space-y-1">
          <div className="px-2.5 pb-1 text-[10px] font-mono uppercase tracking-wider text-zinc-500">
            Engineering Modules
          </div>
          <button
            type="button"
            onClick={() => {
              onSelectModule('problem-detective');
              onCloseMobile();
            }}
            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              activeModule === 'problem-detective'
                ? 'bg-violet-500/15 border-violet-500/35 text-white'
                : 'bg-transparent border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Search
                className={`w-4 h-4 ${
                  activeModule === 'problem-detective'
                    ? 'text-violet-300'
                    : 'text-zinc-500'
                }`}
              />
              Problem Detective
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.05] text-zinc-300">
              {projectReports.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectModule('requirement-dna');
              onCloseMobile();
            }}
            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              activeModule === 'requirement-dna'
                ? 'bg-blue-500/15 border-blue-500/40 text-white'
                : 'bg-transparent border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Dna
                className={`w-4 h-4 ${
                  activeModule === 'requirement-dna'
                    ? 'text-blue-300'
                    : 'text-zinc-500'
                }`}
              />
              Requirement DNA
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.05] text-zinc-300">
              {requirementCount}
            </span>
          </button>

          {UPCOMING_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.label}
                title="Available in upcoming release"
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs text-zinc-500 border border-transparent opacity-70"
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-zinc-600" />
                  {mod.label}
                </span>
                <span className="text-[10px] font-mono text-zinc-600">Soon</span>
              </div>
            );
          })}
        </div>

        {/* Projects */}
        <div className="space-y-2">
          <div className="px-2.5 flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
              Projects ({projects.length})
            </span>
            <button
              type="button"
              onClick={() => setCreatingProject((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[11px] font-mono text-violet-300 hover:text-violet-200 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              New
            </button>
          </div>

          {creatingProject && (
            <form onSubmit={handleCreateSubmit} className="px-1.5 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="Project name..."
                  autoFocus
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[#06060A] border border-violet-500/40 text-xs text-white placeholder:text-zinc-600 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Save project"
                  className="p-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          )}

          <div className="space-y-1">
            {projects.map((proj) => {
              const isSelected = proj.id === activeProjectId;
              const count = reports.filter((r) => r.projectId === proj.id).length;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => onSelectProject(proj.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-white/[0.06] text-white border border-white/12'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.03] border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <FolderKanban
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? 'text-blue-400' : 'text-zinc-500'
                      }`}
                    />
                    <span className="truncate">{proj.name}</span>
                  </span>
                  <span className="text-[10px] font-mono text-zinc-500 ml-2">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Saved Problem Reports */}
        <div className="space-y-2">
          <div className="px-2.5 flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
              Saved Reports ({projectReports.length})
            </span>
            <button
              type="button"
              onClick={() => {
                onNewInvestigation();
                onCloseMobile();
              }}
              className="inline-flex items-center gap-1 text-[11px] font-mono text-blue-300 hover:text-blue-200 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Investigate
            </button>
          </div>

          {projectReports.length === 0 ? (
            <div className="mx-1.5 p-3 rounded-xl bg-white/[0.02] border border-dashed border-white/[0.08] text-[11px] text-zinc-500 leading-relaxed">
              No saved problem reports in this project yet. Submit the discovery form to
              create one.
            </div>
          ) : (
            <div className="space-y-1">
              {projectReports.map((report) => {
                const isSelected = report.id === activeReportId;
                return (
                  <button
                    key={report.id}
                    type="button"
                    onClick={() => {
                      onSelectReport(report.id);
                      onCloseMobile();
                    }}
                    className={`w-full text-left px-2.5 py-2.5 rounded-lg border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-500/12 border-blue-500/40 text-white'
                        : 'bg-transparent border-transparent text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-zinc-400">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${readinessDotColor(
                            report.readiness
                          )}`}
                        />
                        {report.id}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-zinc-500 shrink-0">
                        {report.completeness.percentage}%
                        <FileText className="w-3 h-3 text-zinc-600" />
                      </span>
                    </div>
                    <div className="text-xs font-medium truncate">{report.title}</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Footer Exit */}
      <div className="p-3 border-t border-white/[0.08] shrink-0">
        <button
          type="button"
          onClick={onExitWorkspace}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-zinc-300 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Landing Page
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
