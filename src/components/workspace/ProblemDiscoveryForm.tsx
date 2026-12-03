import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Sparkles,
  RotateCcw,
  ArrowRight,
  AlertCircle,
  Info,
  Paperclip,
  X,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import type {
  AttachedDocumentMeta,
  EvidenceClassification,
  FrequencyOption,
  ProblemDiscoveryInput,
  SeverityOption,
} from '../../types/problemDetective';
import {
  EVIDENCE_CLASSIFICATION_LABELS,
  FREQUENCY_LABELS,
  isIndependentClassification,
  SEVERITY_LABELS,
} from '../../utils/problemAnalyzer';

interface ProblemDiscoveryFormProps {
  projectName: string;
  onSubmit: (input: ProblemDiscoveryInput) => void;
}

const EMPTY_FORM: ProblemDiscoveryInput = {
  problemStatement: '',
  targetAudience: '',
  frequency: 'unknown',
  frequencyNotes: '',
  severity: 'unknown',
  severityNotes: '',
  currentWorkaround: '',
  evidenceProvided: '',
  evidenceClassifications: [],
  evidenceOtherDescription: '',
  uploadedDocument: null,
};

const SAMPLE_DRAFT: ProblemDiscoveryInput = {
  problemStatement:
    'New team members invited to an organization workspace frequently land on an empty dashboard right after accepting their invite, causing them to assume the invite failed.',
  targetAudience:
    'Enterprise team admins and newly invited workspace collaborators on first login',
  frequency: 'daily',
  frequencyNotes: 'Observed in 31% of new team invite acceptances over the past 14 days',
  severity: 'high',
  severityNotes: 'Causes 3.4 manual page refreshes per user and 18 support tickets per week',
  currentWorkaround:
    'Users refresh the browser multiple times, log out and back in, or message their team admin and file a support ticket.',
  evidenceProvided:
    '38 Zendesk support tickets tagged "empty workspace after invite" and 140 session replays showing repeated refreshes within 20 seconds of redirect.',
  evidenceClassifications: ['official_data', 'informal_conversation'],
  evidenceOtherDescription: '',
  uploadedDocument: null,
};

const CLASSIFICATION_OPTIONS: EvidenceClassification[] = [
  'personal_observation',
  'informal_conversation',
  'documented_interview',
  'survey_result',
  'official_data',
  'uploaded_document',
  'other',
];

export const ProblemDiscoveryForm: React.FC<ProblemDiscoveryFormProps> = ({
  projectName,
  onSubmit,
}) => {
  const [form, setForm] = useState<ProblemDiscoveryInput>(EMPTY_FORM);
  const [error, setError] = useState('');

  const toggleClassification = (cls: EvidenceClassification) => {
    setForm((prev) => {
      const exists = prev.evidenceClassifications.includes(cls);
      const next = exists
        ? prev.evidenceClassifications.filter((c) => c !== cls)
        : [...prev.evidenceClassifications, cls];
      return { ...prev, evidenceClassifications: next };
    });
  };

  const handleFileAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    let excerpt: string | undefined;
    if (
      file.size <= 32768 &&
      (file.type.startsWith('text/') ||
        /\.(txt|md|csv|json|log)$/i.test(file.name))
    ) {
      try {
        const text = await file.text();
        excerpt = text.slice(0, 280).trim();
      } catch {
        // Ignore read error
      }
    }

    const attachment: AttachedDocumentMeta = {
      name: file.name,
      sizeBytes: file.size,
      type: file.type || 'application/octet-stream',
      excerpt,
    };

    setForm((prev) => ({
      ...prev,
      uploadedDocument: attachment,
      evidenceClassifications: prev.evidenceClassifications.includes('uploaded_document')
        ? prev.evidenceClassifications
        : [...prev.evidenceClassifications, 'uploaded_document'],
    }));
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.problemStatement.trim().length < 10) {
      setError(
        'Please describe the problem you noticed in at least 10 characters so Problem Detective can analyze it.'
      );
      return;
    }
    setError('');
    onSubmit(form);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      {/* Header Banner */}
      <div className="glass-panel rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge accent="violet">
              <Search className="w-3 h-3" />
              Problem Detective
            </Badge>
            <Badge accent="neutral">{projectName}</Badge>
          </div>
          <h1 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
            Guided Problem Discovery
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-2xl">
            Document what you have observed. Problem Detective classifies your evidence
            honestly, detects conflicting inputs, separates assumptions from verified
            records, and computes validation completeness.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setForm(SAMPLE_DRAFT);
              setError('');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono text-violet-300 bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/30 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Load Sample
          </button>
          <button
            type="button"
            onClick={() => {
              setForm(EMPTY_FORM);
              setError('');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono text-zinc-400 hover:text-white bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Transparency Note */}
      <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-blue-500/[0.06] border border-blue-500/20 text-xs text-blue-200/90">
        <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <span>
          <strong>Evidence Standards:</strong> Informal conversations and personal
          observations are classified as user-reported signals—never as formal
          interviews or verified proof unless documented interviews or primary data are
          explicitly provided.
        </span>
      </div>

      {/* 6-Field Guided Form */}
      <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
        {/* Field 1 */}
        <div className="space-y-2">
          <label
            htmlFor="field-problem"
            className="flex items-center justify-between text-sm font-medium text-white"
          >
            <span>1. What problem have you noticed?</span>
            <span className="text-[11px] font-mono text-violet-300">Required</span>
          </label>
          <textarea
            id="field-problem"
            rows={3}
            value={form.problemStatement}
            onChange={(e) => {
              setForm({ ...form, problemStatement: e.target.value });
              if (error) setError('');
            }}
            placeholder="Describe the specific friction, failure, or bottleneck you observed—avoid jumping straight to a feature solution."
            className="w-full px-4 py-3 rounded-xl bg-[#07070C] border border-white/12 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-500 transition-colors"
          />
        </div>

        {/* Field 2 */}
        <div className="space-y-2">
          <label
            htmlFor="field-audience"
            className="block text-sm font-medium text-white"
          >
            2. Who experiences this problem?
          </label>
          <input
            id="field-audience"
            type="text"
            value={form.targetAudience}
            onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
            placeholder="e.g., Operations managers reconciling weekly supplier invoices in mid-market teams"
            className="w-full px-4 py-3 rounded-xl bg-[#07070C] border border-white/12 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-500 transition-colors"
          />
        </div>

        {/* Fields 3 & 4 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Field 3 */}
          <div className="space-y-2.5 p-4 rounded-xl bg-white/[0.02] border border-white/[0.07]">
            <label
              htmlFor="field-frequency"
              className="block text-sm font-medium text-white"
            >
              3. How frequently does it happen?
            </label>
            <select
              id="field-frequency"
              value={form.frequency}
              onChange={(e) =>
                setForm({ ...form, frequency: e.target.value as FrequencyOption })
              }
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#07070C] border border-white/12 text-sm text-white focus:outline-none focus:border-violet-500 transition-colors"
            >
              {(Object.keys(FREQUENCY_LABELS) as FrequencyOption[]).map((key) => (
                <option key={key} value={key}>
                  {FREQUENCY_LABELS[key]}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={form.frequencyNotes}
              onChange={(e) => setForm({ ...form, frequencyNotes: e.target.value })}
              placeholder="Optional count or rate (e.g., ~25% of weekly sessions)"
              className="w-full px-3.5 py-2 rounded-lg bg-[#07070C] border border-white/10 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          {/* Field 4 */}
          <div className="space-y-2.5 p-4 rounded-xl bg-white/[0.02] border border-white/[0.07]">
            <label
              htmlFor="field-severity"
              className="block text-sm font-medium text-white"
            >
              4. How serious is the problem?
            </label>
            <select
              id="field-severity"
              value={form.severity}
              onChange={(e) =>
                setForm({ ...form, severity: e.target.value as SeverityOption })
              }
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#07070C] border border-white/12 text-sm text-white focus:outline-none focus:border-violet-500 transition-colors"
            >
              {(Object.keys(SEVERITY_LABELS) as SeverityOption[]).map((key) => (
                <option key={key} value={key}>
                  {SEVERITY_LABELS[key]}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={form.severityNotes}
              onChange={(e) => setForm({ ...form, severityNotes: e.target.value })}
              placeholder="Optional cost/impact (e.g., 2 hrs lost/week, churn risk)"
              className="w-full px-3.5 py-2 rounded-lg bg-[#07070C] border border-white/10 text-xs text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
        </div>

        {/* Field 5 */}
        <div className="space-y-2">
          <label
            htmlFor="field-workaround"
            className="block text-sm font-medium text-white"
          >
            5. How do people currently solve it?
          </label>
          <textarea
            id="field-workaround"
            rows={2}
            value={form.currentWorkaround}
            onChange={(e) => setForm({ ...form, currentWorkaround: e.target.value })}
            placeholder="Describe existing manual workarounds, spreadsheets, third-party tools, or if people simply abandon the task."
            className="w-full px-4 py-3 rounded-xl bg-[#07070C] border border-white/12 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-500 transition-colors"
          />
        </div>

        {/* Field 6 */}
        <div className="space-y-3">
          <label
            htmlFor="field-evidence"
            className="block text-sm font-medium text-white"
          >
            6. What evidence do you have that this problem exists?
          </label>
          <textarea
            id="field-evidence"
            rows={3}
            value={form.evidenceProvided}
            onChange={(e) => setForm({ ...form, evidenceProvided: e.target.value })}
            placeholder="Paste concrete observations: support ticket counts, analytics drop-off numbers, survey results, documented interview notes, or describe your observation honestly."
            className="w-full px-4 py-3 rounded-xl bg-[#07070C] border border-white/12 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-500 transition-colors"
          />

          <div className="space-y-2.5 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono text-zinc-400">
                Evidence Classification (select all that apply):
              </span>
              <span className="text-[11px] font-mono text-zinc-500">
                Violet = User-reported • Emerald = Independently verifiable
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {CLASSIFICATION_OPTIONS.map((cls) => {
                const checked = form.evidenceClassifications.includes(cls);
                const independent = isIndependentClassification(cls);
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => toggleClassification(cls)}
                    className={`px-3 py-1.5 rounded-lg text-xs border transition-all cursor-pointer ${
                      checked
                        ? independent
                          ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-200'
                          : 'bg-violet-500/18 border-violet-500/50 text-white'
                        : 'bg-white/[0.02] border-white/10 text-zinc-400 hover:text-zinc-200 hover:border-white/20'
                    }`}
                  >
                    {EVIDENCE_CLASSIFICATION_LABELS[cls]}
                  </button>
                );
              })}
            </div>

            {form.evidenceClassifications.includes('other') && (
              <input
                type="text"
                value={form.evidenceOtherDescription ?? ''}
                onChange={(e) =>
                  setForm({ ...form, evidenceOtherDescription: e.target.value })
                }
                placeholder="Specify the other evidence source..."
                className="w-full px-3.5 py-2 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-violet-500"
              />
            )}

            {/* Local Supporting Document Attachment */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono text-blue-300 bg-blue-500/10 hover:bg-blue-500/18 border border-blue-500/30 transition-colors cursor-pointer">
                <Paperclip className="w-3.5 h-3.5" />
                Attach Supporting Document
                <input
                  type="file"
                  onChange={handleFileAttach}
                  className="hidden"
                />
              </label>

              {form.uploadedDocument && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-zinc-200">
                  <span className="font-mono truncate max-w-[220px]">
                    {form.uploadedDocument.name}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-500">
                    ({Math.max(1, Math.round(form.uploadedDocument.sizeBytes / 1024))} KB)
                  </span>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, uploadedDocument: null })}
                    aria-label="Remove attached document"
                    className="text-zinc-400 hover:text-rose-400 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/[0.08]">
          <span className="text-xs font-mono text-zinc-500">
            Generates a unique Problem ID &amp; saves locally to your workspace.
          </span>
          <Button type="submit" variant="primary" size="lg">
            Generate Problem Report
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </motion.div>
  );
};
