import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Trash2, AlertCircle, Link2, ShieldAlert } from 'lucide-react';
import { Button } from '../ui/Button';
import type { ProblemReport } from '../../types/problemDetective';
import type {
  AcceptanceCriterion,
  RequirementCategory,
  RequirementDnaItem,
  RequirementImplementationStatus,
  RequirementPriority,
  RequirementValidationStatus,
} from '../../types/requirementDna';
import {
  extractEvidenceFromReport,
  IMPLEMENTATION_STATUS_LABELS,
  mapSeverityToPriority,
  REQUIREMENT_CATEGORY_LABELS,
  REQUIREMENT_PRIORITY_LABELS,
  VALIDATION_STATUS_LABELS,
} from '../../utils/requirementDnaEngine';

interface RequirementFormModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialRequirement: RequirementDnaItem | null;
  defaultProblemId?: string | null;
  projectId: string;
  reports: ProblemReport[];
  nextId: string;
  onClose: () => void;
  onSave: (requirement: RequirementDnaItem) => void;
}

export const RequirementFormModal: React.FC<RequirementFormModalProps> = ({
  open,
  mode,
  initialRequirement,
  defaultProblemId,
  projectId,
  reports,
  nextId,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<RequirementCategory>('functional');
  const [relatedProblemId, setRelatedProblemId] = useState('');
  const [supportingEvidence, setSupportingEvidence] = useState('');
  const [affectedUserType, setAffectedUserType] = useState('');
  const [priority, setPriority] = useState<RequirementPriority>('medium');
  const [validationStatus, setValidationStatus] =
    useState<RequirementValidationStatus>('needs_validation');
  const [implementationStatus, setImplementationStatus] =
    useState<RequirementImplementationStatus>('not_started');
  const [dependsOnUnverifiedAssumptions, setDependsOnUnverifiedAssumptions] =
    useState(true);
  const [acceptanceCriteria, setAcceptanceCriteria] = useState<AcceptanceCriterion[]>([]);
  const [newCriterion, setNewCriterion] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;

    if (mode === 'edit' && initialRequirement) {
      setTitle(initialRequirement.title);
      setDescription(initialRequirement.description);
      setCategory(initialRequirement.category);
      setRelatedProblemId(initialRequirement.relatedProblemId);
      setSupportingEvidence(initialRequirement.supportingEvidence);
      setAffectedUserType(initialRequirement.affectedUserType);
      setPriority(initialRequirement.priority);
      setValidationStatus(initialRequirement.validationStatus);
      setImplementationStatus(initialRequirement.implementationStatus);
      setDependsOnUnverifiedAssumptions(
        initialRequirement.dependsOnUnverifiedAssumptions
      );
      setAcceptanceCriteria(initialRequirement.acceptanceCriteria);
    } else {
      const preselectedReport = defaultProblemId
        ? reports.find((r) => r.id === defaultProblemId)
        : undefined;
      if (preselectedReport) {
        const extracted = extractEvidenceFromReport(preselectedReport);
        setRelatedProblemId(preselectedReport.id);
        setSupportingEvidence(extracted.supportingEvidence);
        setAffectedUserType(preselectedReport.input.targetAudience);
        setPriority(mapSeverityToPriority(preselectedReport.input.severity));
        setDependsOnUnverifiedAssumptions(extracted.dependsOnUnverifiedAssumptions);
        setValidationStatus(
          extracted.dependsOnUnverifiedAssumptions
            ? 'blocked_by_assumptions'
            : 'needs_validation'
        );
      } else {
        setRelatedProblemId('');
        setSupportingEvidence('');
        setAffectedUserType('');
        setPriority('medium');
        setDependsOnUnverifiedAssumptions(true);
        setValidationStatus('needs_validation');
      }
      setTitle('');
      setDescription('');
      setCategory('functional');
      setImplementationStatus('not_started');
      setAcceptanceCriteria([]);
    }
    setNewCriterion('');
    setError('');
  }, [open, mode, initialRequirement, defaultProblemId, reports]);

  const handleProblemSelect = (probId: string) => {
    setRelatedProblemId(probId);
    const chosen = reports.find((r) => r.id === probId);
    if (!chosen) return;

    const extracted = extractEvidenceFromReport(chosen);
    if (!supportingEvidence.trim()) {
      setSupportingEvidence(extracted.supportingEvidence);
    }
    if (!affectedUserType.trim()) {
      setAffectedUserType(chosen.input.targetAudience);
    }
    setDependsOnUnverifiedAssumptions(extracted.dependsOnUnverifiedAssumptions);
    if (mode === 'create') {
      setPriority(mapSeverityToPriority(chosen.input.severity));
      setValidationStatus(
        extracted.dependsOnUnverifiedAssumptions
          ? 'blocked_by_assumptions'
          : 'needs_validation'
      );
    }
  };

  const handleAddCriterion = () => {
    const trimmed = newCriterion.trim();
    if (!trimmed) return;
    setAcceptanceCriteria((prev) => [
      ...prev,
      { id: `ac-${Date.now().toString(36)}-${prev.length}`, text: trimmed },
    ]);
    setNewCriterion('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4) {
      setError('Requirement title must be at least 4 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Please provide a detailed description (at least 10 characters).');
      return;
    }

    const linkedReport = relatedProblemId
      ? reports.find((r) => r.id === relatedProblemId)
      : undefined;
    const evidenceLinks = linkedReport
      ? extractEvidenceFromReport(linkedReport).evidenceLinks
      : initialRequirement?.evidenceLinks ?? [];

    const now = new Date().toISOString();
    const saved: RequirementDnaItem = {
      id: mode === 'edit' && initialRequirement ? initialRequirement.id : nextId,
      projectId:
        linkedReport?.projectId ?? initialRequirement?.projectId ?? projectId,
      title: title.trim(),
      description: description.trim(),
      category,
      relatedProblemId,
      supportingEvidence: supportingEvidence.trim(),
      evidenceLinks,
      dependsOnUnverifiedAssumptions,
      affectedUserType: affectedUserType.trim(),
      priority,
      acceptanceCriteria: acceptanceCriteria.filter((ac) => ac.text.trim().length > 0),
      validationStatus,
      implementationStatus,
      createdAt:
        mode === 'edit' && initialRequirement ? initialRequirement.createdAt : now,
      updatedAt: now,
    };

    onSave(saved);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="req-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto glass-panel rounded-2xl p-6 sm:p-7"
          >
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
              <div>
                <span className="text-[11px] font-mono text-blue-300 uppercase">
                  {mode === 'edit' ? initialRequirement?.id : nextId} • Requirement DNA
                </span>
                <h2
                  id="req-modal-title"
                  className="text-lg sm:text-xl font-semibold text-white"
                >
                  {mode === 'edit' ? 'Edit Requirement' : 'Create Requirement'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close requirement modal"
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* Linked Problem */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                  <Link2 className="w-3.5 h-3.5 text-violet-400" />
                  Linked Problem Detective Report
                </label>
                <select
                  value={relatedProblemId}
                  onChange={(e) => handleProblemSelect(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07070C] border border-white/12 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">-- Unlinked (will be flagged by Quality Checker) --</option>
                  {reports.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.id} — {r.title} ({r.readiness})
                    </option>
                  ))}
                </select>
              </div>

              {/* Title */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-300">
                  Requirement Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="e.g., Enforce read-your-own-writes watermark on workspace hydration"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07070C] border border-white/12 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-300">
                  Detailed Description *
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Specify actor, system behavior, boundary conditions, and observable outcome..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07070C] border border-white/12 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Category & Priority & User Type */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-300">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as RequirementCategory)}
                    className="w-full px-3 py-2 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white focus:outline-none"
                  >
                    {(Object.keys(REQUIREMENT_CATEGORY_LABELS) as RequirementCategory[]).map(
                      (k) => (
                        <option key={k} value={k}>
                          {REQUIREMENT_CATEGORY_LABELS[k]}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-300">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as RequirementPriority)}
                    className="w-full px-3 py-2 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white focus:outline-none"
                  >
                    {(Object.keys(REQUIREMENT_PRIORITY_LABELS) as RequirementPriority[]).map(
                      (k) => (
                        <option key={k} value={k}>
                          {REQUIREMENT_PRIORITY_LABELS[k]}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-300">
                    User Type Affected
                  </label>
                  <input
                    type="text"
                    value={affectedUserType}
                    onChange={(e) => setAffectedUserType(e.target.value)}
                    placeholder="e.g., Enterprise admins"
                    className="w-full px-3 py-2 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white placeholder:text-zinc-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Validation & Implementation Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-300">
                    Validation Status
                  </label>
                  <select
                    value={validationStatus}
                    onChange={(e) =>
                      setValidationStatus(e.target.value as RequirementValidationStatus)
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white focus:outline-none"
                  >
                    {(
                      Object.keys(VALIDATION_STATUS_LABELS) as RequirementValidationStatus[]
                    ).map((k) => (
                      <option key={k} value={k}>
                        {VALIDATION_STATUS_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-zinc-300">
                    Implementation Status
                  </label>
                  <select
                    value={implementationStatus}
                    onChange={(e) =>
                      setImplementationStatus(
                        e.target.value as RequirementImplementationStatus
                      )
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white focus:outline-none"
                  >
                    {(
                      Object.keys(
                        IMPLEMENTATION_STATUS_LABELS
                      ) as RequirementImplementationStatus[]
                    ).map((k) => (
                      <option key={k} value={k}>
                        {IMPLEMENTATION_STATUS_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Supporting Evidence */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-300">
                  Supporting Evidence
                </label>
                <textarea
                  rows={2}
                  value={supportingEvidence}
                  onChange={(e) => setSupportingEvidence(e.target.value)}
                  placeholder="Reference the specific metrics, interview logs, or observations from Problem Detective..."
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500"
                />
                <label className="inline-flex items-center gap-2 pt-1 text-xs text-amber-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dependsOnUnverifiedAssumptions}
                    onChange={(e) =>
                      setDependsOnUnverifiedAssumptions(e.target.checked)
                    }
                    className="rounded border-amber-500/40 bg-[#07070C]"
                  />
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  Mark as dependent on unverified assumptions
                </label>
              </div>

              {/* Acceptance Criteria */}
              <div className="space-y-2.5 p-4 rounded-xl bg-white/[0.02] border border-white/[0.08]">
                <label className="block text-xs font-medium text-zinc-300">
                  Acceptance Criteria ({acceptanceCriteria.length})
                </label>

                {acceptanceCriteria.map((ac, idx) => (
                  <div key={ac.id} className="flex items-start gap-2">
                    <input
                      type="text"
                      value={ac.text}
                      onChange={(e) => {
                        const next = [...acceptanceCriteria];
                        next[idx] = { ...ac, text: e.target.value };
                        setAcceptanceCriteria(next);
                      }}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-[#07070C] border border-white/10 text-xs text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setAcceptanceCriteria((prev) =>
                          prev.filter((item) => item.id !== ac.id)
                        )
                      }
                      aria-label="Remove criterion"
                      className="p-1.5 text-zinc-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newCriterion}
                    onChange={(e) => setNewCriterion(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCriterion();
                      }
                    }}
                    placeholder="Add testable acceptance criterion..."
                    className="flex-1 px-3 py-1.5 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white placeholder:text-zinc-600 focus:outline-none"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleAddCriterion}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </Button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="pt-3 border-t border-white/[0.08] flex items-center justify-end gap-2.5">
                <Button type="button" variant="ghost" size="sm" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  {mode === 'edit' ? 'Save Requirement' : 'Create Requirement'}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
