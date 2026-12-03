import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Dna,
  Plus,
  Search,
  Sparkles,
  GitFork,
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  Pencil,
  Trash2,
  Download,
  FileJson,
  CheckCircle2,
  Link2,
  ArrowRight,
  Info,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { RequirementFormModal } from './RequirementFormModal';
import { RequirementTraceabilityView } from './RequirementTraceabilityView';
import type { ProblemReport } from '../../types/problemDetective';
import type {
  RequirementCategory,
  RequirementDnaItem,
  RequirementImplementationStatus,
  RequirementPriority,
  RequirementValidationStatus,
} from '../../types/requirementDna';
import {
  deriveDraftRequirementsFromReport,
  generateRequirementId,
  IMPLEMENTATION_STATUS_LABELS,
  REQUIREMENT_CATEGORY_LABELS,
  REQUIREMENT_PRIORITY_LABELS,
  runRequirementQualityChecks,
  VALIDATION_STATUS_LABELS,
} from '../../utils/requirementDnaEngine';
import {
  formatRequirementsAsJson,
  formatRequirementsAsMarkdown,
} from '../../utils/workspaceStorage';

type DnaTab = 'list' | 'generate' | 'traceability' | 'quality';

interface RequirementDnaWorkspaceProps {
  projectId: string;
  projectName: string;
  reports: ProblemReport[];
  allReports: ProblemReport[];
  requirements: RequirementDnaItem[];
  allRequirements: RequirementDnaItem[];
  preselectedProblemId: string | null;
  onSaveRequirement: (req: RequirementDnaItem) => void;
  onSaveMultipleRequirements: (reqs: RequirementDnaItem[]) => void;
  onDeleteRequirement: (reqId: string) => void;
  onOpenProblemReport: (reportId: string) => void;
  onGoToProblemDetective: () => void;
}

export const RequirementDnaWorkspace: React.FC<RequirementDnaWorkspaceProps> = ({
  projectId,
  projectName,
  reports,
  allReports,
  requirements,
  allRequirements,
  preselectedProblemId,
  onSaveRequirement,
  onSaveMultipleRequirements,
  onDeleteRequirement,
  onOpenProblemReport,
  onGoToProblemDetective,
}) => {
  const [activeTab, setActiveTab] = useState<DnaTab>(
    preselectedProblemId ? 'generate' : 'list'
  );
  const [selectedProblemId, setSelectedProblemId] = useState<string>(
    preselectedProblemId ?? reports[0]?.id ?? allReports[0]?.id ?? ''
  );
  const [draftPreviews, setDraftPreviews] = useState<RequirementDnaItem[]>([]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [validationFilter, setValidationFilter] = useState<string>('all');
  const [problemFilter, setProblemFilter] = useState<string>('all');
  const [onlyIssues, setOnlyIssues] = useState(false);

  // Modal & Confirm Delete
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingRequirement, setEditingRequirement] =
    useState<RequirementDnaItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (preselectedProblemId) {
      setSelectedProblemId(preselectedProblemId);
      setActiveTab('generate');
      setDraftPreviews([]);
    }
  }, [preselectedProblemId]);

  useEffect(() => {
    if (!selectedProblemId && (reports[0] || allReports[0])) {
      setSelectedProblemId((reports[0] ?? allReports[0]).id);
    }
  }, [reports, allReports, selectedProblemId]);

  const availableReports = reports.length > 0 ? reports : allReports;
  const selectedReport =
    availableReports.find((r) => r.id === selectedProblemId) ??
    availableReports[0] ??
    null;

  const qualitySummary = useMemo(
    () => runRequirementQualityChecks(requirements, allReports),
    [requirements, allReports]
  );

  const dashboardMetrics = useMemo(() => {
    const total = requirements.length;
    const criticalOrHigh = requirements.filter(
      (r) => r.priority === 'critical' || r.priority === 'high'
    ).length;
    const needingValidation = requirements.filter(
      (r) =>
        r.validationStatus === 'needs_validation' ||
        r.validationStatus === 'blocked_by_assumptions'
    ).length;
    const missingAc = requirements.filter(
      (r) => r.acceptanceCriteria.filter((ac) => ac.text.trim().length >= 10).length === 0
    ).length;
    const qualityScore =
      total === 0 ? 100 : Math.round((qualitySummary.passingCount / total) * 100);

    return {
      total,
      criticalOrHigh,
      needingValidation,
      missingAc,
      qualityScore,
    };
  }, [requirements, qualitySummary]);

  const filteredRequirements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requirements.filter((req) => {
      if (categoryFilter !== 'all' && req.category !== categoryFilter) return false;
      if (priorityFilter !== 'all' && req.priority !== priorityFilter) return false;
      if (validationFilter !== 'all' && req.validationStatus !== validationFilter)
        return false;
      if (problemFilter === 'unlinked' && req.relatedProblemId) return false;
      if (
        problemFilter !== 'all' &&
        problemFilter !== 'unlinked' &&
        req.relatedProblemId !== problemFilter
      ) {
        return false;
      }
      if (onlyIssues && (qualitySummary.byRequirement[req.id]?.length ?? 0) === 0) {
        return false;
      }
      if (q) {
        const haystack = `${req.id} ${req.title} ${req.description} ${req.relatedProblemId} ${req.affectedUserType}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    requirements,
    searchQuery,
    categoryFilter,
    priorityFilter,
    validationFilter,
    problemFilter,
    onlyIssues,
    qualitySummary,
  ]);

  const nextRequirementId = useMemo(
    () => generateRequirementId(allRequirements),
    [allRequirements]
  );

  const handleDeriveDrafts = () => {
    if (!selectedReport) return;
    const drafts = deriveDraftRequirementsFromReport(selectedReport, allRequirements);
    setDraftPreviews(drafts);
  };

  const handleAcceptAllDrafts = () => {
    if (draftPreviews.length === 0) return;
    onSaveMultipleRequirements(draftPreviews);
    setDraftPreviews([]);
    setActiveTab('list');
  };

  const handleAcceptSingleDraft = (draft: RequirementDnaItem) => {
    onSaveRequirement(draft);
    setDraftPreviews((prev) => prev.filter((d) => d.id !== draft.id));
  };

  const handleQuickUpdate = (
    req: RequirementDnaItem,
    patch: Partial<
      Pick<
        RequirementDnaItem,
        'priority' | 'validationStatus' | 'implementationStatus'
      >
    >
  ) => {
    onSaveRequirement({
      ...req,
      ...patch,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleExportMarkdown = () => {
    const md = formatRequirementsAsMarkdown(
      filteredRequirements,
      allReports,
      projectName
    );
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `requirement-dna-${projectId}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJson = () => {
    const json = formatRequirementsAsJson(filteredRequirements);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `requirement-dna-${projectId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const priorityBadgeColor = (p: RequirementPriority) => {
    switch (p) {
      case 'critical':
        return 'bg-rose-500/15 text-rose-200 border-rose-500/35';
      case 'high':
        return 'bg-amber-500/15 text-amber-200 border-amber-500/35';
      case 'medium':
        return 'bg-blue-500/15 text-blue-200 border-blue-500/35';
      default:
        return 'bg-white/[0.05] text-zinc-300 border-white/15';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="max-w-6xl mx-auto space-y-6"
    >
      {/* Header Banner */}
      <div className="glass-panel rounded-2xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge accent="blue">
              <Dna className="w-3 h-3" />
              Requirement DNA
            </Badge>
            <Badge accent="neutral">{projectName}</Badge>
          </div>
          <h1 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
            Traceable Requirements &amp; Evidence Lineage
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-2xl">
            Convert investigated Problem Detective reports into structured, prioritized,
            and testable software requirements linked directly to their evidence.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setActiveTab('generate')}
          >
            <Sparkles className="w-3.5 h-3.5 text-violet-300" />
            Derive from Problem
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setModalMode('create');
              setEditingRequirement(null);
              setModalOpen(true);
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            New Requirement
          </Button>
        </div>
      </div>

      {/* Dashboard KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="glass-panel rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-mono text-zinc-400">Total Requirements</div>
          <div className="text-2xl font-mono font-semibold text-white">
            {dashboardMetrics.total}
          </div>
          <div className="text-[11px] text-zinc-500">Saved in project</div>
        </div>

        <div className="glass-panel rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-mono text-zinc-400">Critical &amp; High</div>
          <div className="text-2xl font-mono font-semibold text-amber-300">
            {dashboardMetrics.criticalOrHigh}
          </div>
          <div className="text-[11px] text-zinc-500">Top priority scope</div>
        </div>

        <div className="glass-panel rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-mono text-zinc-400">Needs Validation</div>
          <div className="text-2xl font-mono font-semibold text-violet-300">
            {dashboardMetrics.needingValidation}
          </div>
          <div className="text-[11px] text-zinc-500">Unverified or provisional</div>
        </div>

        <div className="glass-panel rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-mono text-zinc-400">Missing Criteria</div>
          <div className="text-2xl font-mono font-semibold text-rose-300">
            {dashboardMetrics.missingAc}
          </div>
          <div className="text-[11px] text-zinc-500">Need acceptance checks</div>
        </div>

        <div className="col-span-2 lg:col-span-1 glass-panel rounded-xl p-4 space-y-1">
          <div className="text-[11px] font-mono text-zinc-400">
            Rule-Based Quality
          </div>
          <div className="text-2xl font-mono font-semibold text-emerald-300">
            {dashboardMetrics.qualityScore}%
          </div>
          <div className="text-[11px] text-zinc-500">
            {qualitySummary.issuesCount} structural issue
            {qualitySummary.issuesCount === 1 ? '' : 's'}
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'list' as const, label: `Requirements (${requirements.length})`, icon: Dna },
            { id: 'generate' as const, label: 'Generate from Problem', icon: Sparkles },
            { id: 'traceability' as const, label: 'Traceability Matrix', icon: GitFork },
            {
              id: 'quality' as const,
              label: `Quality Checker (${qualitySummary.issuesCount})`,
              icon: ShieldCheck,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-blue-500/18 text-white border border-blue-500/45'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {activeTab === 'list' && requirements.length > 0 && (
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleExportMarkdown}>
              <Download className="w-3.5 h-3.5 text-blue-300" />
              Export .MD
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportJson}>
              <FileJson className="w-3.5 h-3.5 text-violet-300" />
              Export .JSON
            </Button>
          </div>
        )}
      </div>

      {/* TAB 1: Requirements Management List */}
      {activeTab === 'list' && (
        <div className="space-y-4">
          {/* Search & Multi-Filters */}
          <div className="glass-panel rounded-2xl p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-4 relative">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ID, title, problem ID, user..."
                  className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
                className="md:col-span-2 px-2.5 py-2 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white focus:outline-none"
              >
                <option value="all">All Categories</option>
                {(Object.keys(REQUIREMENT_CATEGORY_LABELS) as RequirementCategory[]).map(
                  (k) => (
                    <option key={k} value={k}>
                      {REQUIREMENT_CATEGORY_LABELS[k]}
                    </option>
                  )
                )}
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                aria-label="Filter by priority"
                className="md:col-span-2 px-2.5 py-2 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white focus:outline-none"
              >
                <option value="all">All Priorities</option>
                {(Object.keys(REQUIREMENT_PRIORITY_LABELS) as RequirementPriority[]).map(
                  (k) => (
                    <option key={k} value={k}>
                      {REQUIREMENT_PRIORITY_LABELS[k]}
                    </option>
                  )
                )}
              </select>

              <select
                value={validationFilter}
                onChange={(e) => setValidationFilter(e.target.value)}
                aria-label="Filter by validation status"
                className="md:col-span-2 px-2.5 py-2 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white focus:outline-none"
              >
                <option value="all">All Validation</option>
                {(
                  Object.keys(VALIDATION_STATUS_LABELS) as RequirementValidationStatus[]
                ).map((k) => (
                  <option key={k} value={k}>
                    {VALIDATION_STATUS_LABELS[k]}
                  </option>
                ))}
              </select>

              <select
                value={problemFilter}
                onChange={(e) => setProblemFilter(e.target.value)}
                aria-label="Filter by linked problem"
                className="md:col-span-2 px-2.5 py-2 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white focus:outline-none"
              >
                <option value="all">All Problems</option>
                {allReports.map((rep) => (
                  <option key={rep.id} value={rep.id}>
                    {rep.id}
                  </option>
                ))}
                <option value="unlinked">Unlinked</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <label className="inline-flex items-center gap-2 text-zinc-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyIssues}
                  onChange={(e) => setOnlyIssues(e.target.checked)}
                  className="rounded border-white/20 bg-[#07070C]"
                />
                Show only requirements with quality issues
              </label>
              <span className="font-mono text-[11px] text-zinc-500">
                Showing {filteredRequirements.length} of {requirements.length}
              </span>
            </div>
          </div>

          {/* Empty State */}
          {requirements.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center space-y-4">
              <div className="w-11 h-11 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center mx-auto text-blue-300">
                <Dna className="w-5 h-5" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="text-base font-semibold text-white">
                  No Requirements Created Yet
                </h2>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {availableReports.length > 0
                    ? 'Select one of your saved Problem Detective reports to derive traceable requirements, or create a requirement manually.'
                    : 'Start by documenting a problem in Problem Detective, or create a requirement manually.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {availableReports.length > 0 ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setActiveTab('generate')}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Generate from Problem Report
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={onGoToProblemDetective}
                  >
                    Go to Problem Detective
                  </Button>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setModalMode('create');
                    setEditingRequirement(null);
                    setModalOpen(true);
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create Manually
                </Button>
              </div>
            </div>
          ) : filteredRequirements.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center text-xs text-zinc-400">
              No requirements match your active search or filters.
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredRequirements.map((req) => {
                const issues = qualitySummary.byRequirement[req.id] ?? [];
                const linkedReport = req.relatedProblemId
                  ? allReports.find((r) => r.id === req.relatedProblemId)
                  : undefined;

                return (
                  <div
                    key={req.id}
                    className="glass-panel rounded-2xl p-5 space-y-4"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-2 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md text-xs font-mono font-semibold bg-blue-500/15 text-blue-200 border border-blue-500/35">
                            {req.id}
                          </span>
                          <Badge accent="violet">
                            {REQUIREMENT_CATEGORY_LABELS[req.category]}
                          </Badge>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-mono border ${priorityBadgeColor(
                              req.priority
                            )}`}
                          >
                            {REQUIREMENT_PRIORITY_LABELS[req.priority]}
                          </span>
                          {req.dependsOnUnverifiedAssumptions && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono bg-amber-500/15 text-amber-200 border border-amber-500/30">
                              <ShieldAlert className="w-3 h-3" />
                              Depends on Unverified Assumptions
                            </span>
                          )}
                          {issues.length > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono bg-rose-500/15 text-rose-200 border border-rose-500/30">
                              <AlertTriangle className="w-3 h-3" />
                              {issues.length} Quality Issue
                              {issues.length === 1 ? '' : 's'}
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-semibold text-white">
                          {req.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                          {req.description}
                        </p>
                      </div>

                      {/* Quick Controls + Edit/Delete */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <select
                          value={req.priority}
                          onChange={(e) =>
                            handleQuickUpdate(req, {
                              priority: e.target.value as RequirementPriority,
                            })
                          }
                          aria-label={`Priority for ${req.id}`}
                          className="px-2.5 py-1.5 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white focus:outline-none"
                        >
                          {(
                            Object.keys(
                              REQUIREMENT_PRIORITY_LABELS
                            ) as RequirementPriority[]
                          ).map((p) => (
                            <option key={p} value={p}>
                              {REQUIREMENT_PRIORITY_LABELS[p]}
                            </option>
                          ))}
                        </select>

                        <select
                          value={req.validationStatus}
                          onChange={(e) =>
                            handleQuickUpdate(req, {
                              validationStatus: e.target
                                .value as RequirementValidationStatus,
                            })
                          }
                          aria-label={`Validation status for ${req.id}`}
                          className="px-2.5 py-1.5 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white focus:outline-none"
                        >
                          {(
                            Object.keys(
                              VALIDATION_STATUS_LABELS
                            ) as RequirementValidationStatus[]
                          ).map((v) => (
                            <option key={v} value={v}>
                              {VALIDATION_STATUS_LABELS[v]}
                            </option>
                          ))}
                        </select>

                        <select
                          value={req.implementationStatus}
                          onChange={(e) =>
                            handleQuickUpdate(req, {
                              implementationStatus: e.target
                                .value as RequirementImplementationStatus,
                            })
                          }
                          aria-label={`Implementation status for ${req.id}`}
                          className="px-2.5 py-1.5 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white focus:outline-none"
                        >
                          {(
                            Object.keys(
                              IMPLEMENTATION_STATUS_LABELS
                            ) as RequirementImplementationStatus[]
                          ).map((imp) => (
                            <option key={imp} value={imp}>
                              {IMPLEMENTATION_STATUS_LABELS[imp]}
                            </option>
                          ))}
                        </select>

                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setModalMode('edit');
                            setEditingRequirement(req);
                            setModalOpen(true);
                          }}
                        >
                          <Pencil className="w-3.5 h-3.5 text-violet-300" />
                          Edit
                        </Button>

                        {confirmDeleteId === req.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteRequirement(req.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1.5 text-xs text-zinc-400 hover:text-white cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Delete ${req.id}`}
                            onClick={() => setConfirmDeleteId(req.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-zinc-400 hover:text-rose-400" />
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Evidence & Lineage Footer */}
                    <div className="pt-3 border-t border-white/[0.07] grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06]">
                        <div className="text-[10px] font-mono text-zinc-500 uppercase mb-1">
                          Linked Problem
                        </div>
                        {linkedReport ? (
                          <button
                            type="button"
                            onClick={() => onOpenProblemReport(linkedReport.id)}
                            className="inline-flex items-center gap-1.5 text-violet-300 hover:text-violet-200 font-mono text-left cursor-pointer"
                          >
                            <Link2 className="w-3 h-3 shrink-0" />
                            <span className="truncate">
                              {linkedReport.id} — {linkedReport.title}
                            </span>
                          </button>
                        ) : (
                          <span className="text-rose-300 font-mono">
                            {req.relatedProblemId || 'Unlinked'}
                          </span>
                        )}
                      </div>

                      <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06]">
                        <div className="text-[10px] font-mono text-zinc-500 uppercase mb-1">
                          Supporting Evidence ({req.affectedUserType || 'Unspecified user'})
                        </div>
                        <p className="text-zinc-300 line-clamp-2">
                          {req.supportingEvidence || 'No supporting evidence attached.'}
                        </p>
                      </div>

                      <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06]">
                        <div className="text-[10px] font-mono text-zinc-500 uppercase mb-1">
                          Acceptance Criteria ({req.acceptanceCriteria.length})
                        </div>
                        {req.acceptanceCriteria.length > 0 ? (
                          <p className="text-zinc-300 line-clamp-2">
                            {req.acceptanceCriteria[0].text}
                            {req.acceptanceCriteria.length > 1
                              ? ` (+${req.acceptanceCriteria.length - 1} more)`
                              : ''}
                          </p>
                        ) : (
                          <span className="text-rose-300">
                            Missing acceptance criteria
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Generate from Problem Detective Report */}
      {activeTab === 'generate' && (
        <div className="space-y-6">
          {availableReports.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm font-medium text-white">
                No Problem Detective reports found yet.
              </p>
              <p className="text-xs text-zinc-400">
                Create and save a Problem Report in Problem Detective first so
                Requirement DNA can trace requirements directly to it.
              </p>
              <Button variant="primary" size="sm" onClick={onGoToProblemDetective}>
                Open Problem Detective
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          ) : (
            <>
              {/* Problem Selector & Context */}
              <div className="glass-panel rounded-2xl p-6 space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <label
                      htmlFor="dna-problem-select"
                      className="block text-xs font-mono uppercase tracking-wider text-violet-300"
                    >
                      Select Saved Problem Detective Report
                    </label>
                    <select
                      id="dna-problem-select"
                      value={selectedReport?.id ?? ''}
                      onChange={(e) => {
                        setSelectedProblemId(e.target.value);
                        setDraftPreviews([]);
                      }}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#07070C] border border-white/15 text-sm text-white focus:outline-none focus:border-violet-500"
                    >
                      {availableReports.map((rep) => (
                        <option key={rep.id} value={rep.id}>
                          {rep.id} — {rep.title} [{rep.readiness}]
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0 pt-4 md:pt-5">
                    <Button variant="primary" size="sm" onClick={handleDeriveDrafts}>
                      <Sparkles className="w-3.5 h-3.5" />
                      Derive Starter Requirements
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setModalMode('create');
                        setEditingRequirement(null);
                        setModalOpen(true);
                      }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Create Custom Linked Req
                    </Button>
                  </div>
                </div>

                {selectedReport && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-white/[0.08]">
                    <div className="p-3.5 rounded-xl bg-emerald-500/[0.05] border border-emerald-500/20 space-y-1">
                      <div className="text-[11px] font-mono text-emerald-300 uppercase">
                        Independently Verified ({selectedReport.independentlyVerifiedItems.length})
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        {selectedReport.independentlyVerifiedItems[0]?.text ??
                          'None recorded — derived requirements will be marked as dependent on unverified assumptions.'}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-violet-500/[0.05] border border-violet-500/20 space-y-1">
                      <div className="text-[11px] font-mono text-violet-300 uppercase">
                        User-Reported Signals ({selectedReport.userReportedItems.length})
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        {selectedReport.userReportedItems[0]?.text ??
                          'No user-reported items.'}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-amber-500/[0.05] border border-amber-500/20 space-y-1">
                      <div className="text-[11px] font-mono text-amber-300 uppercase">
                        Assumptions ({selectedReport.assumptions.length})
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        {selectedReport.assumptions[0]?.text ??
                          'No unverified assumptions flagged.'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Derived Draft Previews */}
              {draftPreviews.length > 0 && (
                <div className="glass-panel rounded-2xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-white">
                        Derived Starter Requirement Drafts ({draftPreviews.length})
                      </h2>
                      <p className="text-xs text-zinc-400">
                        Deterministic drafts built strictly from {selectedReport?.id}. Review,
                        save individually, or save all to Requirement DNA.
                      </p>
                    </div>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleAcceptAllDrafts}
                    >
                      Save All {draftPreviews.length} Requirements
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {draftPreviews.map((draft) => (
                      <div
                        key={draft.id}
                        className="p-4 rounded-xl bg-[#07070C] border border-white/12 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-mono text-blue-300 font-semibold">
                              {draft.id}
                            </span>
                            <Badge accent="violet">
                              {REQUIREMENT_CATEGORY_LABELS[draft.category]}
                            </Badge>
                            <Badge accent="neutral">
                              {REQUIREMENT_PRIORITY_LABELS[draft.priority]}
                            </Badge>
                            {draft.dependsOnUnverifiedAssumptions && (
                              <span className="text-[11px] font-mono text-amber-300">
                                ⚠ Provisional (Unverified Assumptions)
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleAcceptSingleDraft(draft)}
                            >
                              Save {draft.id}
                            </Button>
                            <button
                              type="button"
                              onClick={() =>
                                setDraftPreviews((prev) =>
                                  prev.filter((d) => d.id !== draft.id)
                                )
                              }
                              className="p-1.5 text-zinc-500 hover:text-rose-400 cursor-pointer"
                              aria-label="Discard draft"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <h3 className="text-sm font-semibold text-white">
                          {draft.title}
                        </h3>
                        <p className="text-xs text-zinc-300 leading-relaxed">
                          {draft.description}
                        </p>

                        <div className="text-[11px] text-zinc-400">
                          <span className="font-mono text-zinc-300">
                            Acceptance Criteria:{' '}
                          </span>
                          {draft.acceptanceCriteria.map((ac) => ac.text).join(' • ')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 3: Traceability Matrix */}
      {activeTab === 'traceability' && (
        <RequirementTraceabilityView
          requirements={requirements}
          reports={allReports}
          onEditRequirement={(req) => {
            setModalMode('edit');
            setEditingRequirement(req);
            setModalOpen(true);
          }}
          onOpenProblemReport={onOpenProblemReport}
        />
      )}

      {/* TAB 4: Rule-Based Requirement Quality Checker */}
      {activeTab === 'quality' && (
        <div className="space-y-4">
          <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-blue-500/[0.06] border border-blue-500/20 text-xs text-blue-200/90">
            <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <span>
              <strong>Rule-Based Structural Checks Only:</strong> These automated checks
              inspect links, evidence presence, description specificity, acceptance
              criteria, assumption dependency, and duplicate overlap. They do not
              constitute AI verification or clinical/user proof.
            </span>
          </div>

          {requirements.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center text-xs text-zinc-400">
              Create requirements first to run quality checks.
            </div>
          ) : qualitySummary.issuesCount === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <h3 className="text-base font-semibold text-white">
                All {requirements.length} Requirements Pass Structural Quality Rules
              </h3>
              <p className="text-xs text-zinc-400">
                Every requirement is linked to a saved Problem Report, includes concrete
                supporting evidence, defines clear acceptance criteria, and has no
                detected duplicates.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {requirements.map((req) => {
                const issues = qualitySummary.byRequirement[req.id] ?? [];
                if (issues.length === 0) return null;
                return (
                  <div
                    key={req.id}
                    className="glass-panel rounded-2xl p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-semibold text-blue-300">
                          {req.id}
                        </span>
                        <span className="text-sm font-semibold text-white">
                          {req.title}
                        </span>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setModalMode('edit');
                          setEditingRequirement(req);
                          setModalOpen(true);
                        }}
                      >
                        <Pencil className="w-3.5 h-3.5 text-violet-300" />
                        Fix Requirement
                      </Button>
                    </div>

                    <div className="space-y-2">
                      {issues.map((issue) => (
                        <div
                          key={issue.id}
                          className={`p-3.5 rounded-xl border space-y-1 ${
                            issue.severity === 'error'
                              ? 'bg-rose-500/[0.06] border-rose-500/25'
                              : 'bg-amber-500/[0.06] border-amber-500/25'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs font-mono">
                            <AlertTriangle
                              className={`w-3.5 h-3.5 ${
                                issue.severity === 'error'
                                  ? 'text-rose-400'
                                  : 'text-amber-400'
                              }`}
                            />
                            <span
                              className={
                                issue.severity === 'error'
                                  ? 'text-rose-200'
                                  : 'text-amber-200'
                              }
                            >
                              {issue.title}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-200">{issue.message}</p>
                          <p className="text-xs text-zinc-400">
                            <span className="font-mono text-zinc-300">Suggestion: </span>
                            {issue.suggestion}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Requirement Modal */}
      <RequirementFormModal
        open={modalOpen}
        mode={modalMode}
        initialRequirement={editingRequirement}
        defaultProblemId={
          activeTab === 'generate' ? selectedReport?.id ?? null : null
        }
        projectId={projectId}
        reports={allReports}
        nextId={nextRequirementId}
        onClose={() => setModalOpen(false)}
        onSave={onSaveRequirement}
      />
    </motion.div>
  );
};
