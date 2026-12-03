import type { ProblemReport } from '../types/problemDetective';
import type {
  RequirementCategory,
  RequirementDnaItem,
  RequirementEvidenceLink,
  RequirementImplementationStatus,
  RequirementPriority,
  RequirementQualityIssue,
  RequirementQualitySummary,
  RequirementValidationStatus,
} from '../types/requirementDna';

export const REQUIREMENT_CATEGORY_LABELS: Record<RequirementCategory, string> = {
  functional: 'Functional',
  non_functional: 'Non-Functional',
  performance: 'Performance',
  security: 'Security',
  usability: 'Usability',
};

export const REQUIREMENT_PRIORITY_LABELS: Record<RequirementPriority, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export const VALIDATION_STATUS_LABELS: Record<RequirementValidationStatus, string> = {
  needs_validation: 'Needs Validation',
  partially_validated: 'Partially Validated',
  validated: 'Validated',
  blocked_by_assumptions: 'Blocked by Assumptions',
};

export const IMPLEMENTATION_STATUS_LABELS: Record<
  RequirementImplementationStatus,
  string
> = {
  not_started: 'Not Started',
  in_design: 'In Design',
  in_progress: 'In Progress',
  implemented: 'Implemented',
  deferred: 'Deferred',
};

const VAGUE_DESCRIPTION_WORDS = [
  'better',
  'nice',
  'good',
  'fast',
  'easy',
  'simple',
  'improve',
  'etc',
  'somehow',
  'properly',
  'correctly',
  'stuff',
  'things',
];

const NO_EVIDENCE_TEXT = /^(none|n\/a|na|nothing|no evidence|tbd|\.+|-+)$/i;

export function generateRequirementId(
  existingRequirements: Pick<RequirementDnaItem, 'id'>[]
): string {
  let maxNum = 0;
  for (const req of existingRequirements) {
    const match = /^REQ-(\d+)$/i.exec(req.id.trim());
    if (match) {
      const n = Number.parseInt(match[1], 10);
      if (!Number.isNaN(n) && n > maxNum) maxNum = n;
    }
  }
  const next = maxNum + 1;
  return `REQ-${String(next).padStart(3, '0')}`;
}

export function mapSeverityToPriority(
  severity: ProblemReport['input']['severity']
): RequirementPriority {
  switch (severity) {
    case 'critical':
      return 'critical';
    case 'high':
      return 'high';
    case 'moderate':
      return 'medium';
    default:
      return 'low';
  }
}

export function extractEvidenceFromReport(report: ProblemReport): {
  evidenceLinks: RequirementEvidenceLink[];
  supportingEvidence: string;
  dependsOnUnverifiedAssumptions: boolean;
} {
  const links: RequirementEvidenceLink[] = [];

  for (const item of report.independentlyVerifiedItems) {
    links.push({
      id: `ev-${item.id}`,
      sourceLabel: `Independently Verified • ${item.tag}`,
      text: item.text,
      tier: 'independently_verified',
    });
  }

  for (const item of report.userReportedItems) {
    // Include concrete user-reported observations & findings
    if (
      item.tag.includes('observation') ||
      item.tag.includes('conversation') ||
      item.tag.includes('Other') ||
      item.tag.includes('Validation Finding') ||
      item.tag.includes('Evidence')
    ) {
      links.push({
        id: `ev-${item.id}`,
        sourceLabel: `User-Reported • ${item.tag}`,
        text: item.text,
        tier: 'user_reported',
      });
    }
  }

  // If no verified or observational items exist, surface the report's assumptions transparently
  if (links.length === 0 && report.assumptions.length > 0) {
    for (const assump of report.assumptions.slice(0, 2)) {
      links.push({
        id: `ev-${assump.id}`,
        sourceLabel: `Assumption Only • ${assump.tag}`,
        text: assump.text,
        tier: 'assumption',
      });
    }
  }

  const hasVerified = report.independentlyVerifiedItems.length > 0;
  const dependsOnUnverifiedAssumptions = !hasVerified;

  let supportingEvidence = report.input.evidenceProvided.trim();
  if (!supportingEvidence && links.length > 0) {
    supportingEvidence = links.map((l) => `[${l.sourceLabel}] ${l.text}`).join(' | ');
  }

  return {
    evidenceLinks: links,
    supportingEvidence,
    dependsOnUnverifiedAssumptions,
  };
}

export function deriveDraftRequirementsFromReport(
  report: ProblemReport,
  existingRequirements: RequirementDnaItem[]
): RequirementDnaItem[] {
  const now = new Date().toISOString();
  const { evidenceLinks, supportingEvidence, dependsOnUnverifiedAssumptions } =
    extractEvidenceFromReport(report);

  const priority = mapSeverityToPriority(report.input.severity);
  const affectedUserType =
    report.input.targetAudience.trim() || 'Unspecified user cohort (needs scoping)';
  const validationStatus: RequirementValidationStatus = dependsOnUnverifiedAssumptions
    ? 'blocked_by_assumptions'
    : report.readiness === 'Independently Corroborated'
      ? 'partially_validated'
      : 'needs_validation';

  const drafts: RequirementDnaItem[] = [];
  const tempExisting = [...existingRequirements];

  const pushDraft = (
    partial: Omit<
      RequirementDnaItem,
      | 'id'
      | 'projectId'
      | 'relatedProblemId'
      | 'supportingEvidence'
      | 'evidenceLinks'
      | 'dependsOnUnverifiedAssumptions'
      | 'affectedUserType'
      | 'priority'
      | 'validationStatus'
      | 'implementationStatus'
      | 'createdAt'
      | 'updatedAt'
    > & { priorityOverride?: RequirementPriority }
  ) => {
    const id = generateRequirementId(tempExisting);
    const item: RequirementDnaItem = {
      id,
      projectId: report.projectId,
      title: partial.title,
      description: partial.description,
      category: partial.category,
      relatedProblemId: report.id,
      supportingEvidence,
      evidenceLinks,
      dependsOnUnverifiedAssumptions,
      affectedUserType,
      priority: partial.priorityOverride ?? priority,
      acceptanceCriteria: partial.acceptanceCriteria,
      validationStatus,
      implementationStatus: 'not_started',
      createdAt: now,
      updatedAt: now,
    };
    tempExisting.push(item);
    drafts.push(item);
  };

  // 1. Core Functional Requirement directly anchored to the Problem Statement
  const problemSummary = report.input.problemStatement.trim();
  const workaroundClause = report.input.currentWorkaround.trim()
    ? ` Replaces manual workaround: "${report.input.currentWorkaround.trim()}".`
    : '';

  pushDraft({
    title: `Resolve: ${report.title}`,
    description: `Address the reported problem for ${affectedUserType}: ${problemSummary}${workaroundClause}`,
    category: 'functional',
    acceptanceCriteria: [
      {
        id: `ac-${Date.now()}-1`,
        text: `Affected users (${affectedUserType}) complete the core workflow without encountering the reported failure condition.`,
      },
      {
        id: `ac-${Date.now()}-2`,
        text: dependsOnUnverifiedAssumptions
          ? 'PENDING EVIDENCE: Confirm measurable success threshold after completing Problem Detective validation.'
          : `Observed friction drops measurably relative to baseline noted in ${report.id}.`,
      },
    ],
  });

  const combinedText = `${problemSummary} ${report.input.severityNotes} ${report.input.frequencyNotes}`.toLowerCase();

  // 2. Conditional Usability Requirement if UI/empty/confusing/refresh cues appear
  if (
    /\b(empty|blank|confus|refresh|dashboard|onboarding|ui|ux|message|feedback|state)\b/i.test(
      combinedText
    )
  ) {
    pushDraft({
      title: `Deterministic State Feedback for ${report.title}`,
      description: `Ensure ${affectedUserType} never receive misleading empty or broken UI states while backend state is still synchronizing or resolving.`,
      category: 'usability',
      priorityOverride: priority === 'low' ? 'medium' : priority,
      acceptanceCriteria: [
        {
          id: `ac-${Date.now()}-3`,
          text: 'Display explicit in-progress or diagnostic feedback instead of a blank or zero-state screen during async transitions.',
        },
      ],
    });
  }

  // 3. Conditional Performance Requirement if latency/timeout/slow/lag cues appear
  if (/\b(slow|latency|timeout|lag|delay|seconds|ms|hang|load|freeze)\b/i.test(combinedText)) {
    pushDraft({
      title: `Bounded Response & Sync Threshold for ${report.title}`,
      description: `Enforce predictable latency bounds and graceful fallback behavior so ${affectedUserType} do not stall or trigger retry loops.`,
      category: 'performance',
      acceptanceCriteria: [
        {
          id: `ac-${Date.now()}-4`,
          text: 'Define and verify an upper latency threshold with deterministic timeout fallback before releasing to production.',
        },
      ],
    });
  }

  // 4. Conditional Security / Access Requirement if auth/permission/role/billing/token cues appear
  if (/\b(auth|token|permission|role|iam|access|invite|sso|scim|billing|invoice|seat)\b/i.test(combinedText)) {
    pushDraft({
      title: `Authorization & Consistency Guard for ${report.title}`,
      description: `Guarantee role, token, or tenant state consistency for ${affectedUserType} without exposing unauthorized or stale tenant state.`,
      category: 'security',
      acceptanceCriteria: [
        {
          id: `ac-${Date.now()}-5`,
          text: 'Verify permission or session state transitions atomically before granting or caching workspace access.',
        },
      ],
    });
  }

  return drafts;
}

function tokenizeForSimilarity(text: string): Set<string> {
  const stopWords = new Set([
    'the',
    'and',
    'for',
    'with',
    'that',
    'this',
    'from',
    'into',
    'user',
    'users',
    'must',
    'should',
    'when',
    'where',
    'are',
    'was',
    'were',
    'have',
    'has',
  ]);
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !stopWords.has(t));
  return new Set(tokens);
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function runRequirementQualityChecks(
  requirements: RequirementDnaItem[],
  reports: ProblemReport[]
): RequirementQualitySummary {
  const reportMap = new Map(reports.map((r) => [r.id, r]));
  const byRequirement: Record<string, RequirementQualityIssue[]> = {};
  const tokenMap = new Map<string, Set<string>>();

  for (const req of requirements) {
    tokenMap.set(req.id, tokenizeForSimilarity(`${req.title} ${req.description}`));
  }

  let issuesCount = 0;
  let passingCount = 0;

  for (const req of requirements) {
    const issues: RequirementQualityIssue[] = [];
    const linkedReport = req.relatedProblemId
      ? reportMap.get(req.relatedProblemId)
      : undefined;

    // 1. Missing or invalid linked problem
    if (!req.relatedProblemId || !linkedReport) {
      issues.push({
        id: `qc-${req.id}-problem`,
        requirementId: req.id,
        code: 'missing_problem',
        severity: 'error',
        title: 'No Linked Problem Report',
        message: req.relatedProblemId
          ? `Referenced problem ID "${req.relatedProblemId}" was not found in saved Problem Detective reports.`
          : 'This requirement is not linked to any Problem Detective report.',
        suggestion:
          'Link this requirement to a saved Problem Detective report so its origin can be traced.',
      });
    }

    // 2. Missing supporting evidence
    const hasEvidenceText =
      req.supportingEvidence.trim().length >= 12 &&
      !NO_EVIDENCE_TEXT.test(req.supportingEvidence.trim());
    const hasNonAssumptionEvidence = req.evidenceLinks.some(
      (e) => e.tier !== 'assumption'
    );
    if (!hasEvidenceText && !hasNonAssumptionEvidence) {
      issues.push({
        id: `qc-${req.id}-evidence`,
        requirementId: req.id,
        code: 'missing_evidence',
        severity: 'error',
        title: 'Missing Supporting Evidence',
        message:
          'No concrete user-reported or independently verified supporting evidence is attached.',
        suggestion:
          'Attach supporting observations, logs, or survey/interview evidence from the linked Problem Report.',
      });
    }

    // 3. Vague description
    const desc = req.description.trim();
    const vagueHits = VAGUE_DESCRIPTION_WORDS.filter((w) =>
      new RegExp(`\\b${w}\\b`, 'i').test(desc)
    );
    if (desc.length < 35 || vagueHits.length >= 2) {
      issues.push({
        id: `qc-${req.id}-vague`,
        requirementId: req.id,
        code: 'vague_description',
        severity: 'warning',
        title: 'Vague Requirement Description',
        message:
          desc.length < 35
            ? 'Description is too brief (< 35 characters) to specify clear system behavior.'
            : `Description relies on subjective terms (${vagueHits
                .slice(0, 3)
                .map((w) => `"${w}"`)
                .join(', ')}) without concrete constraints.`,
        suggestion:
          'Specify the exact actor, system action, boundary condition, and observable outcome.',
      });
    }

    // 4. Missing acceptance criteria
    const validCriteria = req.acceptanceCriteria.filter(
      (ac) => ac.text.trim().length >= 10
    );
    if (validCriteria.length === 0) {
      issues.push({
        id: `qc-${req.id}-ac`,
        requirementId: req.id,
        code: 'missing_acceptance_criteria',
        severity: 'error',
        title: 'Missing Acceptance Criteria',
        message:
          'No testable acceptance criteria are defined to verify when this requirement is satisfied.',
        suggestion:
          'Add at least one specific, testable acceptance criterion with clear pass/fail conditions.',
      });
    }

    // 5. Based entirely on unverified assumptions
    const hasVerifiedEvidence =
      req.evidenceLinks.some((e) => e.tier === 'independently_verified') ||
      Boolean(linkedReport && linkedReport.independentlyVerifiedItems.length > 0);
    if (req.dependsOnUnverifiedAssumptions || !hasVerifiedEvidence) {
      issues.push({
        id: `qc-${req.id}-assumptions`,
        requirementId: req.id,
        code: 'unverified_assumptions_only',
        severity: req.validationStatus === 'validated' ? 'error' : 'warning',
        title: 'Depends on Unverified Assumptions',
        message:
          req.validationStatus === 'validated'
            ? 'Marked "Validated", but underlying problem evidence contains no independently verified records.'
            : 'No independently verified evidence backs this requirement yet; treat scope as provisional.',
        suggestion:
          'Gather official data, survey results, or documented interviews in Problem Detective before committing to implementation.',
      });
    }

    // 6. Duplicate or very similar requirements
    const myTokens = tokenMap.get(req.id) ?? new Set<string>();
    const similarIds: string[] = [];
    for (const other of requirements) {
      if (other.id === req.id) continue;
      const otherTokens = tokenMap.get(other.id) ?? new Set<string>();
      const sim = jaccardSimilarity(myTokens, otherTokens);
      if (sim >= 0.58) {
        similarIds.push(other.id);
      }
    }
    if (similarIds.length > 0) {
      issues.push({
        id: `qc-${req.id}-duplicate`,
        requirementId: req.id,
        code: 'possible_duplicate',
        severity: 'warning',
        title: 'Possible Duplicate or Overlapping Requirement',
        message: `High wording overlap detected with ${similarIds.join(', ')}.`,
        suggestion:
          'Merge overlapping requirements or clarify distinct acceptance criteria so each ID owns a single responsibility.',
      });
    }

    byRequirement[req.id] = issues;
    if (issues.length === 0) {
      passingCount += 1;
    } else {
      issuesCount += issues.length;
    }
  }

  return {
    total: requirements.length,
    passingCount,
    issuesCount,
    byRequirement,
  };
}
