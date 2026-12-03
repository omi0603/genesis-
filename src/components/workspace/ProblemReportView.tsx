import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  FileWarning,
  Pencil,
  Save,
  X,
  Trash2,
  Plus,
  RefreshCw,
  Download,
  Check,
  ShieldAlert,
  UserCheck,
  GitCompareArrows,
  Paperclip,
  Gauge,
  Dna,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import type {
  AttachedDocumentMeta,
  EvidenceClassification,
  FrequencyOption,
  GenesisProject,
  ProblemReport,
  SeverityOption,
  SupportingFinding,
} from '../../types/problemDetective';
import {
  analyzeProblemInput,
  EVIDENCE_CLASSIFICATION_LABELS,
  FREQUENCY_LABELS,
  isIndependentClassification,
  refreshReportDerivedMetrics,
  SEVERITY_LABELS,
} from '../../utils/problemAnalyzer';
import { formatReportAsMarkdown } from '../../utils/workspaceStorage';

interface ProblemReportViewProps {
  report: ProblemReport;
  projects: GenesisProject[];
  onSaveReport: (updated: ProblemReport) => void;
  onDeleteReport: (reportId: string) => void;
  onNewInvestigation: () => void;
  onSendToRequirementDna?: (reportId: string) => void;
}

const CLASSIFICATION_OPTIONS: EvidenceClassification[] = [
  'personal_observation',
  'informal_conversation',
  'documented_interview',
  'survey_result',
  'official_data',
  'uploaded_document',
  'other',
];

interface FindingDraftState {
  classification: EvidenceClassification;
  otherLabel: string;
  summary: string;
  reference: string;
  attachment?: AttachedDocumentMeta;
}

const INITIAL_FINDING_DRAFT: FindingDraftState = {
  classification: 'personal_observation',
  otherLabel: '',
  summary: '',
  reference: '',
  attachment: undefined,
};

export const ProblemReportView: React.FC<ProblemReportViewProps> = ({
  report,
  projects,
  onSaveReport,
  onDeleteReport,
  onNewInvestigation,
  onSendToRequirementDna,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<ProblemReport>(report);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [activeFindingQuestionId, setActiveFindingQuestionId] = useState<string | null>(
    null
  );
  const [findingDraft, setFindingDraft] = useState<FindingDraftState>(
    INITIAL_FINDING_DRAFT
  );

  useEffect(() => {
    setDraft(report);
    setIsEditing(false);
    setConfirmDelete(false);
    setActiveFindingQuestionId(null);
    setFindingDraft(INITIAL_FINDING_DRAFT);
  }, [report]);

  const activeProject =
    projects.find((p) => p.id === report.projectId) ?? projects[0];

  const readinessBadgeAccent = (readiness: ProblemReport['readiness']) => {
    switch (readiness) {
      case 'Independently Corroborated':
        return 'emerald';
      case 'Partially Corroborated':
        return 'blue';
      case 'User-Reported Signal':
        return 'violet';
      default:
        return 'neutral';
    }
  };

  const triggerSavedBanner = () => {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  const handleSave = () => {
    const recomputed = refreshReportDerivedMetrics({
      ...draft,
      title: draft.title.trim() || 'Untitled Problem Investigation',
    });
    onSaveReport(recomputed);
    setIsEditing(false);
    triggerSavedBanner();
  };

  const handleReanalyzeFromInputs = () => {
    const source = isEditing ? draft : report;
    const recomputed = analyzeProblemInput(source.input, {
      id: source.id,
      projectId: source.projectId,
      title: source.title,
      createdAt: source.createdAt,
      existingFollowUps: source.followUpQuestions,
    });
    if (isEditing) {
      setDraft(recomputed);
    } else {
      onSaveReport(recomputed);
      triggerSavedBanner();
    }
  };

  const handleToggleQuestionResolved = (questionId: string) => {
    const updatedQuestions = report.followUpQuestions.map((q) =>
      q.id === questionId ? { ...q, resolved: !q.resolved } : q
    );
    const updated = refreshReportDerivedMetrics({
      ...report,
      followUpQuestions: updatedQuestions,
    });
    onSaveReport(updated);
    triggerSavedBanner();
  };

  const handleQuestionAnswerChange = (questionId: string, answer: string) => {
    const updatedQuestions = report.followUpQuestions.map((q) =>
      q.id === questionId ? { ...q, answer } : q
    );
    const updated = refreshReportDerivedMetrics({
      ...report,
      followUpQuestions: updatedQuestions,
    });
    onSaveReport(updated);
  };

  const handleFindingFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    let excerpt: string | undefined;
    if (
      file.size <= 32768 &&
      (file.type.startsWith('text/') || /\.(txt|md|csv|json|log)$/i.test(file.name))
    ) {
      try {
        excerpt = (await file.text()).slice(0, 240).trim();
      } catch {
        // Ignore read error
      }
    }
    setFindingDraft((prev) => ({
      ...prev,
      attachment: {
        name: file.name,
        sizeBytes: file.size,
        type: file.type || 'application/octet-stream',
        excerpt,
      },
    }));
    e.target.value = '';
  };

  const handleAddFinding = (questionId: string) => {
    if (!findingDraft.summary.trim() && !findingDraft.attachment) return;

    const newFinding: SupportingFinding = {
      id: `finding-${Date.now().toString(36)}`,
      classification: findingDraft.classification,
      otherLabel:
        findingDraft.classification === 'other'
          ? findingDraft.otherLabel.trim() || undefined
          : undefined,
      summary:
        findingDraft.summary.trim() ||
        `Attached file: ${findingDraft.attachment?.name}`,
      reference: findingDraft.reference.trim() || undefined,
      attachment: findingDraft.attachment,
      createdAt: new Date().toISOString(),
    };

    const updatedQuestions = report.followUpQuestions.map((q) =>
      q.id === questionId
        ? { ...q, resolved: true, findings: [...q.findings, newFinding] }
        : q
    );

    const reevaluated = analyzeProblemInput(report.input, {
      id: report.id,
      projectId: report.projectId,
      title: report.title,
      createdAt: report.createdAt,
      existingFollowUps: updatedQuestions,
    });

    onSaveReport(reevaluated);
    setActiveFindingQuestionId(null);
    setFindingDraft(INITIAL_FINDING_DRAFT);
    triggerSavedBanner();
  };

  const handleRemoveFinding = (questionId: string, findingId: string) => {
    const updatedQuestions = report.followUpQuestions.map((q) =>
      q.id === questionId
        ? { ...q, findings: q.findings.filter((f) => f.id !== findingId) }
        : q
    );

    const reevaluated = analyzeProblemInput(report.input, {
      id: report.id,
      projectId: report.projectId,
      title: report.title,
      createdAt: report.createdAt,
      existingFollowUps: updatedQuestions,
    });

    onSaveReport(reevaluated);
    triggerSavedBanner();
  };

  const handleDownloadMarkdown = () => {
    const md = formatReportAsMarkdown(report, activeProject?.name ?? 'Workspace');
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.id.toLowerCase()}-problem-report.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleDraftClassification = (cls: EvidenceClassification) => {
    const exists = draft.input.evidenceClassifications.includes(cls);
    const next = exists
      ? draft.input.evidenceClassifications.filter((c) => c !== cls)
      : [...draft.input.evidenceClassifications, cls];
    setDraft({
      ...draft,
      input: { ...draft.input, evidenceClassifications: next },
    });
  };

  const viewReport = isEditing ? draft : report;

  return (
    <motion.div
      key={report.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="max-w-5xl mx-auto space-y-6"
    >
      {/* Top Report Header Card */}
      <div className="glass-panel rounded-2xl p-6 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-md text-xs font-mono font-semibold bg-violet-500/15 text-violet-200 border border-violet-500/35">
                {report.id}
              </span>
              <Badge accent={readinessBadgeAccent(viewReport.readiness)}>
                {viewReport.readiness}
              </Badge>
              <Badge accent="neutral">{activeProject?.name}</Badge>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400">
                  <Check className="w-3.5 h-3.5" />
                  Saved locally
                </span>
              )}
            </div>

            {isEditing ? (
              <div className="space-y-3 pt-1">
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07070C] border border-violet-500/45 text-lg font-semibold text-white focus:outline-none"
                  aria-label="Report title"
                />
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-zinc-400 font-mono">Project:</span>
                  <select
                    value={draft.projectId}
                    onChange={(e) => setDraft({ ...draft, projectId: e.target.value })}
                    className="px-3 py-1.5 rounded-lg bg-[#07070C] border border-white/15 text-xs text-white focus:outline-none"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <h1 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                {report.title}
              </h1>
            )}

            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              {viewReport.readinessReason}
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isEditing ? (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleReanalyzeFromInputs}
                  title="Recompute confidence tiers, contradictions, gaps, and completeness from edited inputs"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-blue-400" />
                  Re-analyze
                </Button>
                <Button variant="primary" size="sm" onClick={handleSave}>
                  <Save className="w-3.5 h-3.5" />
                  Save Changes
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setDraft(report);
                    setIsEditing(false);
                  }}
                >
                  <X className="w-3.5 h-3.5" />
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleReanalyzeFromInputs}
                  title="Re-evaluate evidence confidence and contradictions from current inputs and findings"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-blue-300" />
                  Re-evaluate
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setDraft(report);
                    setIsEditing(true);
                  }}
                >
                  <Pencil className="w-3.5 h-3.5 text-violet-300" />
                  Edit Report
                </Button>
                <Button variant="secondary" size="sm" onClick={handleDownloadMarkdown}>
                  <Download className="w-3.5 h-3.5 text-blue-300" />
                  Export .MD
                </Button>
                {confirmDelete ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onDeleteReport(report.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-2 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-white cursor-pointer"
                    >
                      Keep
                    </button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmDelete(true)}
                    aria-label="Delete report"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-zinc-400 hover:text-rose-400" />
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Report Quality: Validation Completeness Percentage */}
        <div className="p-4 rounded-xl bg-[#07070C] border border-white/[0.08] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-200">
              <Gauge className="w-4 h-4 text-blue-400" />
              <span>Validation Completeness</span>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="text-zinc-400">
                {viewReport.completeness.answeredQuestions}/
                {viewReport.completeness.totalQuestions} follow-ups addressed
              </span>
              <span className="text-sm font-semibold text-white">
                {viewReport.completeness.percentage}%
              </span>
            </div>
          </div>

          <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              style={{ width: `${viewReport.completeness.percentage}%` }}
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-400 transition-all duration-300"
            />
          </div>

          <p className="text-[11px] text-zinc-400 leading-relaxed">
            {viewReport.completeness.disclaimer}
          </p>
        </div>

        {/* Metadata Strip */}
        <div className="pt-2 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono text-zinc-500">
          <div className="flex flex-wrap items-center gap-4">
            <span>Created: {new Date(report.createdAt).toLocaleString()}</span>
            <span>Updated: {new Date(report.updatedAt).toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-zinc-400">
              Local Deterministic Analysis • Saved to Browser Storage
            </span>
            <button
              type="button"
              onClick={onNewInvestigation}
              className="text-violet-300 hover:text-violet-200 underline underline-offset-4 cursor-pointer"
            >
              + New Investigation
            </button>
          </div>
        </div>
      </div>

      {/* Contradiction Detection Panel */}
      {viewReport.contradictions.length > 0 && (
        <div className="rounded-2xl p-6 bg-rose-500/[0.06] border border-rose-500/30 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GitCompareArrows className="w-4 h-4 text-rose-400" />
              <h2 className="text-sm sm:text-base font-semibold text-white">
                Contradictions &amp; Conflicting Answers Detected
              </h2>
            </div>
            <Badge accent="neutral">{viewReport.contradictions.length} Flagged</Badge>
          </div>

          <div className="space-y-2.5">
            {viewReport.contradictions.map((c) => (
              <div
                key={c.id}
                className="p-3.5 rounded-xl bg-[#09070D]/90 border border-rose-500/25 space-y-1.5"
              >
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                  <span
                    className={`px-2 py-0.5 rounded uppercase ${
                      c.severity === 'conflict'
                        ? 'bg-rose-500/20 text-rose-200 border border-rose-500/35'
                        : 'bg-amber-500/20 text-amber-200 border border-amber-500/35'
                    }`}
                  >
                    {c.severity}
                  </span>
                  <span className="text-zinc-300">{c.fields.join(' ↔ ')}</span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-100 leading-relaxed">
                  {c.description}
                </p>
                <p className="text-xs text-zinc-400">
                  <span className="font-mono text-zinc-300">Resolution: </span>
                  {c.resolutionHint}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section A: Captured Discovery Inputs */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-mono uppercase tracking-wider text-zinc-300">
            Captured Discovery Inputs
          </h2>
          {isEditing && (
            <span className="text-[11px] font-mono text-blue-300">
              Edit inputs below, then click &quot;Re-analyze&quot; or &quot;Save Changes&quot;
            </span>
          )}
        </div>

        {isEditing ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-zinc-400 font-mono">1. Problem Noticed</label>
              <textarea
                rows={2}
                value={draft.input.problemStatement}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    input: { ...draft.input, problemStatement: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#07070C] border border-white/12 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-zinc-400 font-mono">2. Target Audience</label>
              <input
                type="text"
                value={draft.input.targetAudience}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    input: { ...draft.input, targetAudience: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#07070C] border border-white/12 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-zinc-400 font-mono">5. Current Workaround</label>
              <input
                type="text"
                value={draft.input.currentWorkaround}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    input: { ...draft.input, currentWorkaround: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#07070C] border border-white/12 text-sm text-white focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-zinc-400 font-mono">3. Frequency</label>
              <select
                value={draft.input.frequency}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    input: {
                      ...draft.input,
                      frequency: e.target.value as FrequencyOption,
                    },
                  })
                }
                className="w-full px-3.5 py-2 rounded-lg bg-[#07070C] border border-white/12 text-sm text-white focus:outline-none"
              >
                {(Object.keys(FREQUENCY_LABELS) as FrequencyOption[]).map((k) => (
                  <option key={k} value={k}>
                    {FREQUENCY_LABELS[k]}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={draft.input.frequencyNotes}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    input: { ...draft.input, frequencyNotes: e.target.value },
                  })
                }
                placeholder="Frequency notes..."
                className="w-full px-3 py-1.5 rounded-lg bg-[#07070C] border border-white/10 text-xs text-zinc-200 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-zinc-400 font-mono">4. Severity</label>
              <select
                value={draft.input.severity}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    input: {
                      ...draft.input,
                      severity: e.target.value as SeverityOption,
                    },
                  })
                }
                className="w-full px-3.5 py-2 rounded-lg bg-[#07070C] border border-white/12 text-sm text-white focus:outline-none"
              >
                {(Object.keys(SEVERITY_LABELS) as SeverityOption[]).map((k) => (
                  <option key={k} value={k}>
                    {SEVERITY_LABELS[k]}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={draft.input.severityNotes}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    input: { ...draft.input, severityNotes: e.target.value },
                  })
                }
                placeholder="Severity notes..."
                className="w-full px-3 py-1.5 rounded-lg bg-[#07070C] border border-white/10 text-xs text-zinc-200 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-zinc-400 font-mono">
                6. Evidence Provided &amp; Classifications
              </label>
              <textarea
                rows={2}
                value={draft.input.evidenceProvided}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    input: { ...draft.input, evidenceProvided: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#07070C] border border-white/12 text-sm text-white focus:outline-none focus:border-violet-500"
              />
              <div className="flex flex-wrap gap-1.5">
                {CLASSIFICATION_OPTIONS.map((cls) => {
                  const active = draft.input.evidenceClassifications.includes(cls);
                  const independent = isIndependentClassification(cls);
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => toggleDraftClassification(cls)}
                      className={`px-2.5 py-1 rounded-md text-[11px] border cursor-pointer ${
                        active
                          ? independent
                            ? 'bg-emerald-500/18 border-emerald-500/50 text-emerald-200'
                            : 'bg-violet-500/20 border-violet-500/50 text-white'
                          : 'bg-white/[0.02] border-white/10 text-zinc-400'
                      }`}
                    >
                      {EVIDENCE_CLASSIFICATION_LABELS[cls]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div className="md:col-span-2 lg:col-span-3 p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.07]">
              <div className="text-[11px] font-mono text-zinc-500 uppercase mb-1">
                1. Problem Observed
              </div>
              <p className="text-sm text-zinc-100 leading-relaxed">
                {report.input.problemStatement}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.07]">
              <div className="text-[11px] font-mono text-zinc-500 uppercase mb-1">
                2. Who Experiences It
              </div>
              <p className="text-xs sm:text-sm text-zinc-200">
                {report.input.targetAudience || 'Not specified'}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.07]">
              <div className="text-[11px] font-mono text-zinc-500 uppercase mb-1">
                3. Frequency
              </div>
              <p className="text-xs sm:text-sm text-zinc-200">
                {FREQUENCY_LABELS[report.input.frequency]}
              </p>
              {report.input.frequencyNotes && (
                <p className="mt-1 text-xs text-zinc-400">
                  {report.input.frequencyNotes}
                </p>
              )}
            </div>
            <div className="p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.07]">
              <div className="text-[11px] font-mono text-zinc-500 uppercase mb-1">
                4. Severity
              </div>
              <p className="text-xs sm:text-sm text-zinc-200">
                {SEVERITY_LABELS[report.input.severity]}
              </p>
              {report.input.severityNotes && (
                <p className="mt-1 text-xs text-zinc-400">
                  {report.input.severityNotes}
                </p>
              )}
            </div>
            <div className="p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.07]">
              <div className="text-[11px] font-mono text-zinc-500 uppercase mb-1">
                5. Current Workaround
              </div>
              <p className="text-xs sm:text-sm text-zinc-200">
                {report.input.currentWorkaround || 'Not specified'}
              </p>
            </div>
            <div className="md:col-span-2 p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.07]">
              <div className="text-[11px] font-mono text-zinc-500 uppercase mb-1">
                6. Evidence Provided &amp; Classifications
              </div>
              <p className="text-xs sm:text-sm text-zinc-200">
                {report.input.evidenceProvided || 'No supporting evidence provided yet.'}
              </p>
              {report.input.uploadedDocument && (
                <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-mono text-blue-300">
                  <Paperclip className="w-3.5 h-3.5" />
                  {report.input.uploadedDocument.name}
                </div>
              )}
              {report.input.evidenceClassifications.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {report.input.evidenceClassifications.map((cls) => (
                    <Badge
                      key={cls}
                      accent={isIndependentClassification(cls) ? 'emerald' : 'violet'}
                    >
                      {EVIDENCE_CLASSIFICATION_LABELS[cls]}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Section B: Evidence Confidence Partition (4 Distinct Categories) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Independently Verified Information */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <h2 className="text-base font-semibold text-white">
                Independently Verified Information
              </h2>
            </div>
            <Badge accent="emerald">
              {viewReport.independentlyVerifiedItems.length} Verified
            </Badge>
          </div>

          {isEditing ? (
            <div className="space-y-2.5">
              {draft.independentlyVerifiedItems.map((item, idx) => (
                <div key={item.id} className="flex items-start gap-2">
                  <textarea
                    rows={2}
                    value={item.text}
                    onChange={(e) => {
                      const next = [...draft.independentlyVerifiedItems];
                      next[idx] = { ...item, text: e.target.value };
                      setDraft({ ...draft, independentlyVerifiedItems: next });
                    }}
                    className="flex-1 px-3 py-2 rounded-lg bg-[#07070C] border border-emerald-500/30 text-xs text-zinc-100 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        independentlyVerifiedItems:
                          draft.independentlyVerifiedItems.filter(
                            (v) => v.id !== item.id
                          ),
                      })
                    }
                    className="p-2 text-zinc-500 hover:text-rose-400 cursor-pointer"
                    aria-label="Remove verified item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    independentlyVerifiedItems: [
                      ...draft.independentlyVerifiedItems,
                      {
                        id: `ver-${Date.now()}`,
                        tag: 'Official data',
                        tier: 'independently_verified',
                        text: '',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-300 hover:text-emerald-200 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Verified Record
              </button>
            </div>
          ) : report.independentlyVerifiedItems.length === 0 ? (
            <div className="p-4 rounded-xl bg-white/[0.02] border border-dashed border-white/10 text-xs text-zinc-400 leading-relaxed">
              No independently verified information recorded yet. Personal observations
              and informal conversations remain under User-Reported Information until
              corroborated by official data, survey results, documented interviews, or
              uploaded documents.
            </div>
          ) : (
            <div className="space-y-3">
              {report.independentlyVerifiedItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-emerald-500/[0.06] border border-emerald-500/20 space-y-1.5"
                >
                  <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-300">
                    {item.tag}
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-100 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 2. User-Reported Information */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-violet-400" />
              <h2 className="text-base font-semibold text-white">
                User-Reported Information
              </h2>
            </div>
            <Badge accent="violet">
              {viewReport.userReportedItems.length} Self-Reported
            </Badge>
          </div>

          {isEditing ? (
            <div className="space-y-2.5">
              {draft.userReportedItems.map((item, idx) => (
                <div key={item.id} className="flex items-start gap-2">
                  <textarea
                    rows={2}
                    value={item.text}
                    onChange={(e) => {
                      const next = [...draft.userReportedItems];
                      next[idx] = { ...item, text: e.target.value };
                      setDraft({ ...draft, userReportedItems: next });
                    }}
                    className="flex-1 px-3 py-2 rounded-lg bg-[#07070C] border border-violet-500/30 text-xs text-zinc-100 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        userReportedItems: draft.userReportedItems.filter(
                          (u) => u.id !== item.id
                        ),
                      })
                    }
                    className="p-2 text-zinc-500 hover:text-rose-400 cursor-pointer"
                    aria-label="Remove user-reported item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    userReportedItems: [
                      ...draft.userReportedItems,
                      {
                        id: `usr-${Date.now()}`,
                        tag: 'Personal observation',
                        tier: 'user_reported',
                        text: '',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-mono text-violet-300 hover:text-violet-200 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add User-Reported Item
              </button>
            </div>
          ) : report.userReportedItems.length === 0 ? (
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-zinc-400">
              No user-reported items recorded.
            </div>
          ) : (
            <div className="space-y-3">
              {report.userReportedItems.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-violet-500/[0.06] border border-violet-500/20 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-violet-300">
                      {item.tag}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-violet-500/15 text-violet-200 border border-violet-500/30">
                      USER-REPORTED
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-100 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3. Assumptions */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <h2 className="text-base font-semibold text-white">Assumptions</h2>
            </div>
            <Badge accent="neutral">
              {viewReport.assumptions.length} Unverified
            </Badge>
          </div>

          {isEditing ? (
            <div className="space-y-2.5">
              {draft.assumptions.map((item, idx) => (
                <div key={item.id} className="flex items-start gap-2">
                  <textarea
                    rows={2}
                    value={item.text}
                    onChange={(e) => {
                      const next = [...draft.assumptions];
                      next[idx] = { ...item, text: e.target.value };
                      setDraft({ ...draft, assumptions: next });
                    }}
                    className="flex-1 px-3 py-2 rounded-lg bg-[#07070C] border border-amber-500/30 text-xs text-zinc-100 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        assumptions: draft.assumptions.filter(
                          (a) => a.id !== item.id
                        ),
                      })
                    }
                    className="p-2 text-zinc-500 hover:text-rose-400 cursor-pointer"
                    aria-label="Remove assumption"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    assumptions: [
                      ...draft.assumptions,
                      {
                        id: `assump-${Date.now()}`,
                        tag: 'Unverified Assumption',
                        tier: 'assumption',
                        text: '',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-mono text-amber-300 hover:text-amber-200 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Assumption
              </button>
            </div>
          ) : report.assumptions.length === 0 ? (
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-zinc-400">
              No unverified assumptions flagged.
            </div>
          ) : (
            <div className="space-y-3">
              {report.assumptions.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl bg-amber-500/[0.06] border border-amber-500/20 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300">
                      {item.tag}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-amber-500/15 text-amber-200 border border-amber-500/30">
                      ASSUMPTION
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 4. Missing Information */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileWarning className="w-4 h-4 text-rose-400" />
              <h2 className="text-base font-semibold text-white">Missing Information</h2>
            </div>
            <Badge accent="neutral">
              {viewReport.missingInformation.length} Gaps
            </Badge>
          </div>

          {isEditing ? (
            <div className="space-y-2">
              {draft.missingInformation.map((gap, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <input
                    type="text"
                    value={gap}
                    onChange={(e) => {
                      const next = [...draft.missingInformation];
                      next[idx] = e.target.value;
                      setDraft({ ...draft, missingInformation: next });
                    }}
                    className="flex-1 px-3 py-2 rounded-lg bg-[#07070C] border border-white/12 text-xs text-zinc-100 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        missingInformation: draft.missingInformation.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    className="p-2 text-zinc-500 hover:text-rose-400 cursor-pointer"
                    aria-label="Remove missing info item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    missingInformation: [...draft.missingInformation, ''],
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-mono text-rose-300 hover:text-rose-200 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Missing Gap
              </button>
            </div>
          ) : report.missingInformation.length === 0 ? (
            <div className="p-4 rounded-xl bg-emerald-500/[0.05] border border-emerald-500/20 text-xs text-emerald-200">
              All core problem dimensions have initial coverage.
            </div>
          ) : (
            <ul className="space-y-2.5">
              {report.missingInformation.map((gap, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.025] border border-white/[0.07] text-xs sm:text-sm text-zinc-300 leading-relaxed"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-1" />
                  <span>{gap}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Section C: Interactive Follow-Up Questions & Supporting Findings */}
      <div className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-blue-400" />
            <h2 className="text-base font-semibold text-white">
              Validation Follow-Up Questions &amp; Supporting Findings
            </h2>
          </div>
          <Badge accent="blue">
            {report.completeness.answeredQuestions} /{' '}
            {report.completeness.totalQuestions} Answered
          </Badge>
        </div>

        {isEditing ? (
          <div className="space-y-3">
            {draft.followUpQuestions.map((q, idx) => (
              <div
                key={q.id}
                className="p-3 rounded-xl bg-[#07070C] border border-white/10 space-y-2"
              >
                <div className="flex items-start gap-2">
                  <input
                    type="text"
                    value={q.question}
                    onChange={(e) => {
                      const next = [...draft.followUpQuestions];
                      next[idx] = { ...q, question: e.target.value };
                      setDraft({ ...draft, followUpQuestions: next });
                    }}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/10 text-xs text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        followUpQuestions: draft.followUpQuestions.filter(
                          (item) => item.id !== q.id
                        ),
                      })
                    }
                    className="p-1.5 text-zinc-500 hover:text-rose-400 cursor-pointer"
                    aria-label="Remove question"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={q.rationale}
                  onChange={(e) => {
                    const next = [...draft.followUpQuestions];
                    next[idx] = { ...q, rationale: e.target.value };
                    setDraft({ ...draft, followUpQuestions: next });
                  }}
                  placeholder="Why this matters..."
                  className="w-full px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/[0.06] text-[11px] text-zinc-400 focus:outline-none"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setDraft({
                  ...draft,
                  followUpQuestions: [
                    ...draft.followUpQuestions,
                    {
                      id: `q-${Date.now()}`,
                      question: '',
                      rationale: 'Custom validation check',
                      resolved: false,
                      answer: '',
                      findings: [],
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1.5 text-xs font-mono text-blue-300 hover:text-blue-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Validation Question
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {report.followUpQuestions.map((q) => {
              const isAddingFinding = activeFindingQuestionId === q.id;
              return (
                <div
                  key={q.id}
                  className={`p-4 sm:p-5 rounded-xl border transition-colors space-y-3 ${
                    q.resolved
                      ? 'bg-emerald-500/[0.04] border-emerald-500/25'
                      : 'bg-white/[0.025] border-white/[0.07]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleQuestionResolved(q.id)}
                      aria-label={
                        q.resolved ? 'Mark question unanswered' : 'Mark question answered'
                      }
                      className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                        q.resolved
                          ? 'bg-emerald-500 border-emerald-400 text-white'
                          : 'border-white/25 bg-transparent hover:border-blue-400'
                      }`}
                    >
                      {q.resolved && <Check className="w-3 h-3" />}
                    </button>

                    <div className="flex-1 space-y-2">
                      <p
                        className={`text-xs sm:text-sm font-medium leading-relaxed ${
                          q.resolved ? 'text-zinc-300' : 'text-white'
                        }`}
                      >
                        {q.question}
                      </p>
                      <p className="text-[11px] text-zinc-400">{q.rationale}</p>

                      {/* Answer Field */}
                      <textarea
                        rows={2}
                        value={q.answer}
                        onChange={(e) =>
                          handleQuestionAnswerChange(q.id, e.target.value)
                        }
                        placeholder="Write your validation answer here (auto-saved locally)..."
                        className="w-full px-3 py-2 rounded-lg bg-[#07070C] border border-white/[0.08] text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500/60"
                      />

                      {/* Attached Supporting Findings */}
                      {q.findings.length > 0 && (
                        <div className="space-y-2 pt-1">
                          {q.findings.map((finding) => {
                            const independent = isIndependentClassification(
                              finding.classification
                            );
                            const clsLabel =
                              finding.classification === 'other' && finding.otherLabel
                                ? `Other (${finding.otherLabel})`
                                : EVIDENCE_CLASSIFICATION_LABELS[finding.classification];

                            return (
                              <div
                                key={finding.id}
                                className="flex items-start justify-between gap-3 p-3 rounded-lg bg-[#06060A] border border-white/[0.08]"
                              >
                                <div className="space-y-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <Badge
                                      accent={independent ? 'emerald' : 'violet'}
                                    >
                                      {clsLabel}
                                    </Badge>
                                    {finding.attachment && (
                                      <span className="inline-flex items-center gap-1 text-[11px] font-mono text-blue-300">
                                        <Paperclip className="w-3 h-3" />
                                        {finding.attachment.name}
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-xs text-zinc-200 leading-relaxed">
                                    {finding.summary}
                                  </p>
                                  {finding.reference && (
                                    <p className="text-[11px] font-mono text-zinc-500">
                                      Ref: {finding.reference}
                                    </p>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveFinding(q.id, finding.id)}
                                  aria-label="Remove supporting finding"
                                  className="p-1 text-zinc-500 hover:text-rose-400 cursor-pointer shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Attach Finding Toggle / Drawer */}
                      {isAddingFinding ? (
                        <div className="p-3.5 rounded-xl bg-[#07070C] border border-blue-500/35 space-y-3 mt-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-mono text-blue-300">
                              Attach Supporting Finding
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveFindingQuestionId(null);
                                setFindingDraft(INITIAL_FINDING_DRAFT);
                              }}
                              className="text-zinc-500 hover:text-white cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <select
                              value={findingDraft.classification}
                              onChange={(e) =>
                                setFindingDraft({
                                  ...findingDraft,
                                  classification: e.target
                                    .value as EvidenceClassification,
                                })
                              }
                              className="px-3 py-2 rounded-lg bg-white/[0.03] border border-white/12 text-xs text-white focus:outline-none"
                            >
                              {CLASSIFICATION_OPTIONS.map((cls) => (
                                <option key={cls} value={cls}>
                                  {EVIDENCE_CLASSIFICATION_LABELS[cls]}
                                </option>
                              ))}
                            </select>

                            <input
                              type="text"
                              value={findingDraft.reference}
                              onChange={(e) =>
                                setFindingDraft({
                                  ...findingDraft,
                                  reference: e.target.value,
                                })
                              }
                              placeholder="Optional reference (ticket ID, survey link, date)"
                              className="px-3 py-2 rounded-lg bg-white/[0.03] border border-white/12 text-xs text-white placeholder:text-zinc-600 focus:outline-none"
                            />
                          </div>

                          {findingDraft.classification === 'other' && (
                            <input
                              type="text"
                              value={findingDraft.otherLabel}
                              onChange={(e) =>
                                setFindingDraft({
                                  ...findingDraft,
                                  otherLabel: e.target.value,
                                })
                              }
                              placeholder="Describe other source type..."
                              className="w-full px-3 py-2 rounded-lg bg-white/[0.03] border border-white/12 text-xs text-white placeholder:text-zinc-600 focus:outline-none"
                            />
                          )}

                          <textarea
                            rows={2}
                            value={findingDraft.summary}
                            onChange={(e) =>
                              setFindingDraft({
                                ...findingDraft,
                                summary: e.target.value,
                              })
                            }
                            placeholder="Summarize what this finding showed..."
                            className="w-full px-3 py-2 rounded-lg bg-white/[0.03] border border-white/12 text-xs text-white placeholder:text-zinc-600 focus:outline-none"
                          />

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-mono text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 cursor-pointer">
                                <Paperclip className="w-3 h-3" />
                                {findingDraft.attachment
                                  ? findingDraft.attachment.name
                                  : 'Attach File'}
                                <input
                                  type="file"
                                  onChange={handleFindingFileChange}
                                  className="hidden"
                                />
                              </label>
                            </div>

                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              onClick={() => handleAddFinding(q.id)}
                            >
                              Save Finding
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveFindingQuestionId(q.id);
                              setFindingDraft(INITIAL_FINDING_DRAFT);
                            }}
                            className="inline-flex items-center gap-1.5 text-[11px] font-mono text-blue-300 hover:text-blue-200 cursor-pointer"
                          >
                            <Paperclip className="w-3 h-3" />
                            Attach Supporting Finding
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
};
