import React, { useState } from 'react';
import {
  Search,
  FileCheck2,
  Dna,
  CheckSquare,
  FlaskConical,
  Activity,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import type { ProblemReport } from '../../types/problemDetective';
import type { RequirementDnaItem } from '../../types/requirementDna';
import {
  REQUIREMENT_CATEGORY_LABELS,
  REQUIREMENT_PRIORITY_LABELS,
  VALIDATION_STATUS_LABELS,
} from '../../utils/requirementDnaEngine';

interface RequirementTraceabilityViewProps {
  requirements: RequirementDnaItem[];
  reports: ProblemReport[];
  onEditRequirement: (req: RequirementDnaItem) => void;
  onOpenProblemReport: (reportId: string) => void;
}

export const RequirementTraceabilityView: React.FC<
  RequirementTraceabilityViewProps
> = ({ requirements, reports, onEditRequirement, onOpenProblemReport }) => {
  const [selectedProblemFilter, setSelectedProblemFilter] = useState<string>('all');
  const [selectedReqId, setSelectedReqId] = useState<string | null>(
    requirements[0]?.id ?? null
  );

  const reportMap = new Map(reports.map((r) => [r.id, r]));

  const filteredRequirements = requirements.filter((req) => {
    if (selectedProblemFilter === 'all') return true;
    if (selectedProblemFilter === 'unlinked') return !req.relatedProblemId;
    return req.relatedProblemId === selectedProblemFilter;
  });

  const activeReq =
    filteredRequirements.find((r) => r.id === selectedReqId) ??
    filteredRequirements[0] ??
    null;

  const activeProblem = activeReq?.relatedProblemId
    ? reportMap.get(activeReq.relatedProblemId)
    : undefined;

  if (requirements.length === 0) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center space-y-2">
        <p className="text-sm font-medium text-white">
          No requirements in this project yet.
        </p>
        <p className="text-xs text-zinc-400">
          Generate requirements from a Problem Detective report or create one manually to
          inspect the end-to-end traceability chain.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="text-xs font-mono uppercase tracking-wider text-blue-300">
            End-to-End Traceability Lineage
          </div>
          <p className="text-xs text-zinc-400">
            Problem → Evidence → Requirement → Acceptance Criteria → Test Case (Pending) →
            Outcome (Pending)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-zinc-400">Filter by Problem:</span>
          <select
            value={selectedProblemFilter}
            onChange={(e) => {
              setSelectedProblemFilter(e.target.value);
              setSelectedReqId(null);
            }}
            className="px-3 py-1.5 rounded-lg bg-[#07070C] border border-white/12 text-xs text-white focus:outline-none"
          >
            <option value="all">All Problems ({requirements.length})</option>
            {reports.map((rep) => {
              const count = requirements.filter(
                (req) => req.relatedProblemId === rep.id
              ).length;
              return (
                <option key={rep.id} value={rep.id}>
                  {rep.id} — {rep.title} ({count})
                </option>
              );
            })}
            <option value="unlinked">
              Unlinked Requirements (
              {requirements.filter((r) => !r.relatedProblemId).length})
            </option>
          </select>
        </div>
      </div>

      {/* Requirement Selector Chips */}
      <div className="flex flex-wrap gap-2">
        {filteredRequirements.map((req) => {
          const isSelected = activeReq?.id === req.id;
          return (
            <button
              key={req.id}
              type="button"
              onClick={() => setSelectedReqId(req.id)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-blue-500/18 border-blue-500/55 text-white shadow-[0_0_20px_-6px_rgba(59,130,246,0.5)]'
                  : 'bg-white/[0.025] border-white/10 text-zinc-400 hover:text-white'
              }`}
            >
              <span className="font-mono font-semibold text-blue-300">{req.id}</span>
              <span className="truncate max-w-[200px]">{req.title}</span>
              {req.dependsOnUnverifiedAssumptions && (
                <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {/* 6-Stage Traceability Chain */}
      {activeReq && (
        <div className="glass-panel rounded-2xl p-5 sm:p-7 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3.5 items-stretch">
            {/* Node 1: Problem */}
            <div className="p-4 rounded-xl bg-[#07070C] border border-violet-500/35 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-1 text-[10px] font-mono uppercase text-violet-300">
                  <span className="flex items-center gap-1.5">
                    <Search className="w-3.5 h-3.5" />
                    1. Problem
                  </span>
                  <ArrowRight className="w-3 h-3 text-zinc-600 hidden xl:inline" />
                </div>
                {activeProblem ? (
                  <>
                    <div className="text-xs font-mono text-white font-semibold">
                      {activeProblem.id}
                    </div>
                    <p className="text-xs text-zinc-300 leading-snug">
                      {activeProblem.title}
                    </p>
                    <Badge accent="violet">{activeProblem.readiness}</Badge>
                  </>
                ) : (
                  <div className="text-xs text-rose-300 flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>No Problem Detective report linked.</span>
                  </div>
                )}
              </div>

              {activeProblem && (
                <button
                  type="button"
                  onClick={() => onOpenProblemReport(activeProblem.id)}
                  className="text-[11px] font-mono text-violet-300 hover:text-violet-200 text-left underline underline-offset-4 cursor-pointer"
                >
                  Open Problem Report
                </button>
              )}
            </div>

            {/* Node 2: Evidence */}
            <div className="p-4 rounded-xl bg-[#07070C] border border-emerald-500/30 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-1 text-[10px] font-mono uppercase text-emerald-300">
                  <span className="flex items-center gap-1.5">
                    <FileCheck2 className="w-3.5 h-3.5" />
                    2. Evidence
                  </span>
                  <ArrowRight className="w-3 h-3 text-zinc-600 hidden xl:inline" />
                </div>

                {activeReq.evidenceLinks.length > 0 ? (
                  <div className="space-y-1.5">
                    {activeReq.evidenceLinks.slice(0, 3).map((ev) => (
                      <div
                        key={ev.id}
                        className="p-2 rounded-lg bg-white/[0.03] border border-white/[0.07] space-y-1"
                      >
                        <div
                          className={`text-[9px] font-mono uppercase ${
                            ev.tier === 'independently_verified'
                              ? 'text-emerald-300'
                              : ev.tier === 'user_reported'
                                ? 'text-violet-300'
                                : 'text-amber-300'
                          }`}
                        >
                          {ev.sourceLabel}
                        </div>
                        <p className="text-[11px] text-zinc-300 line-clamp-2">
                          {ev.text}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : activeReq.supportingEvidence ? (
                  <p className="text-xs text-zinc-300 leading-snug">
                    {activeReq.supportingEvidence}
                  </p>
                ) : (
                  <div className="text-xs text-rose-300 flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>No supporting evidence attached.</span>
                  </div>
                )}
              </div>
            </div>

            {/* Node 3: Requirement */}
            <div className="p-4 rounded-xl bg-[#090F1E] border border-blue-500/45 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-1 text-[10px] font-mono uppercase text-blue-300">
                  <span className="flex items-center gap-1.5">
                    <Dna className="w-3.5 h-3.5" />
                    3. Requirement
                  </span>
                  <ArrowRight className="w-3 h-3 text-zinc-600 hidden xl:inline" />
                </div>
                <div className="text-xs font-mono font-semibold text-white">
                  {activeReq.id}
                </div>
                <p className="text-xs font-medium text-white leading-snug">
                  {activeReq.title}
                </p>
                <div className="flex flex-wrap gap-1">
                  <Badge accent="blue">
                    {REQUIREMENT_CATEGORY_LABELS[activeReq.category]}
                  </Badge>
                  <Badge accent="neutral">
                    {REQUIREMENT_PRIORITY_LABELS[activeReq.priority]}
                  </Badge>
                </div>
                <div className="text-[10px] font-mono text-zinc-400">
                  {VALIDATION_STATUS_LABELS[activeReq.validationStatus]}
                </div>
                {activeReq.dependsOnUnverifiedAssumptions && (
                  <div className="text-[10px] font-mono text-amber-300 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3 shrink-0" />
                    Unverified assumptions
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onEditRequirement(activeReq)}
                className="text-[11px] font-mono text-blue-300 hover:text-blue-200 text-left underline underline-offset-4 cursor-pointer"
              >
                Edit Requirement
              </button>
            </div>

            {/* Node 4: Acceptance Criteria */}
            <div className="p-4 rounded-xl bg-[#07070C] border border-white/15 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-1 text-[10px] font-mono uppercase text-zinc-300">
                  <span className="flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                    4. Acceptance
                  </span>
                  <ArrowRight className="w-3 h-3 text-zinc-600 hidden xl:inline" />
                </div>

                {activeReq.acceptanceCriteria.length > 0 ? (
                  <ul className="space-y-1.5">
                    {activeReq.acceptanceCriteria.map((ac) => (
                      <li
                        key={ac.id}
                        className="text-[11px] text-zinc-300 bg-white/[0.025] border border-white/[0.06] rounded-md p-2 leading-snug"
                      >
                        {ac.text}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-xs text-rose-300 flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>Missing acceptance criteria.</span>
                  </div>
                )}
              </div>
            </div>

            {/* Node 5: Test Case (Not Created Yet) */}
            <div className="p-4 rounded-xl bg-white/[0.015] border border-dashed border-white/12 flex flex-col justify-between gap-3 opacity-80">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-1 text-[10px] font-mono uppercase text-zinc-500">
                  <span className="flex items-center gap-1.5">
                    <FlaskConical className="w-3.5 h-3.5" />
                    5. Test Case
                  </span>
                  <ArrowRight className="w-3 h-3 text-zinc-700 hidden xl:inline" />
                </div>
                <div className="text-xs font-mono text-zinc-400">Not Created Yet</div>
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Test cases will be generated once Counterfactual &amp; Application
                  Builder modules are connected.
                </p>
              </div>
            </div>

            {/* Node 6: Outcome (Not Measured Yet) */}
            <div className="p-4 rounded-xl bg-white/[0.015] border border-dashed border-white/12 flex flex-col justify-between gap-3 opacity-80">
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-zinc-500">
                  <Activity className="w-3.5 h-3.5" />
                  6. Outcome
                </div>
                <div className="text-xs font-mono text-zinc-400">Not Measured Yet</div>
                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Real-world outcomes appear only after deployment and Impact Monitor
                  telemetry.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Problem-Grouped Requirements Overview */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400">
          Requirements Linked Per Problem Report
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reports.map((rep) => {
            const linkedReqs = requirements.filter(
              (r) => r.relatedProblemId === rep.id
            );
            return (
              <div
                key={rep.id}
                className="glass-panel rounded-xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono text-violet-300">
                      {rep.id} • {rep.readiness}
                    </div>
                    <div className="text-sm font-semibold text-white truncate">
                      {rep.title}
                    </div>
                  </div>
                  <Badge accent={linkedReqs.length > 0 ? 'blue' : 'neutral'}>
                    {linkedReqs.length} Req{linkedReqs.length === 1 ? '' : 's'}
                  </Badge>
                </div>

                {linkedReqs.length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    No requirements linked to this problem report yet.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {linkedReqs.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setSelectedReqId(r.id)}
                        className="w-full text-left flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white/[0.025] hover:bg-white/[0.05] border border-white/[0.06] text-xs cursor-pointer"
                      >
                        <span className="truncate text-zinc-200">
                          <span className="font-mono text-blue-300 mr-2">{r.id}</span>
                          {r.title}
                        </span>
                        <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                          {REQUIREMENT_PRIORITY_LABELS[r.priority]}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
