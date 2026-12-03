import type {
  EvidenceClassification,
  FollowUpQuestion,
  GenesisProject,
  ProblemDiscoveryInput,
  ProblemReport,
  WorkspaceModule,
  WorkspaceState,
} from '../types/problemDetective';
import type { RequirementDnaItem } from '../types/requirementDna';
import {
  analyzeProblemInput,
  COMPLETENESS_DISCLAIMER,
  EVIDENCE_CLASSIFICATION_LABELS,
} from './problemAnalyzer.ts';
import {
  IMPLEMENTATION_STATUS_LABELS,
  REQUIREMENT_CATEGORY_LABELS,
  REQUIREMENT_PRIORITY_LABELS,
  VALIDATION_STATUS_LABELS,
} from './requirementDnaEngine.ts';

export const WORKSPACE_STORAGE_KEY = 'project_genesis_workspace_v1';

export function createDefaultProject(): GenesisProject {
  return {
    id: 'proj-default',
    name: 'Core Product Discovery',
    description: 'Primary investigation workspace for Problem Detective reports.',
    createdAt: new Date().toISOString(),
  };
}

function mapLegacySources(rawSources: unknown): EvidenceClassification[] {
  if (!Array.isArray(rawSources)) return [];
  const mapping: Record<string, EvidenceClassification> = {
    analytics_metrics: 'official_data',
    support_tickets: 'official_data',
    user_interviews: 'documented_interview',
    direct_observation: 'personal_observation',
    personal_hunch: 'personal_observation',
    personal_observation: 'personal_observation',
    informal_conversation: 'informal_conversation',
    documented_interview: 'documented_interview',
    survey_result: 'survey_result',
    official_data: 'official_data',
    uploaded_document: 'uploaded_document',
    other: 'other',
  };
  const mapped = rawSources
    .map((s) => (typeof s === 'string' ? mapping[s] : undefined))
    .filter((s): s is EvidenceClassification => Boolean(s));
  return Array.from(new Set(mapped));
}

function normalizeReport(raw: Record<string, unknown>): ProblemReport | null {
  if (!raw || typeof raw.id !== 'string' || typeof raw.projectId !== 'string') {
    return null;
  }

  const rawInput = (raw.input ?? {}) as Record<string, unknown>;
  const input: ProblemDiscoveryInput = {
    problemStatement: String(rawInput.problemStatement ?? ''),
    targetAudience: String(rawInput.targetAudience ?? ''),
    frequency: (rawInput.frequency as ProblemDiscoveryInput['frequency']) ?? 'unknown',
    frequencyNotes: String(rawInput.frequencyNotes ?? ''),
    severity: (rawInput.severity as ProblemDiscoveryInput['severity']) ?? 'unknown',
    severityNotes: String(rawInput.severityNotes ?? ''),
    currentWorkaround: String(rawInput.currentWorkaround ?? ''),
    evidenceProvided: String(rawInput.evidenceProvided ?? ''),
    evidenceClassifications: Array.isArray(rawInput.evidenceClassifications)
      ? mapLegacySources(rawInput.evidenceClassifications)
      : mapLegacySources(rawInput.evidenceSources),
    evidenceOtherDescription:
      typeof rawInput.evidenceOtherDescription === 'string'
        ? rawInput.evidenceOtherDescription
        : undefined,
    uploadedDocument:
      (rawInput.uploadedDocument as ProblemDiscoveryInput['uploadedDocument']) ?? null,
  };

  const rawQuestions = Array.isArray(raw.followUpQuestions)
    ? (raw.followUpQuestions as Record<string, unknown>[])
    : [];

  const followUpQuestions: FollowUpQuestion[] = rawQuestions.map((q, idx) => ({
    id: typeof q.id === 'string' ? q.id : `q-migrated-${idx}`,
    question: String(q.question ?? ''),
    rationale: String(q.rationale ?? ''),
    resolved: Boolean(q.resolved),
    answer:
      typeof q.answer === 'string'
        ? q.answer
        : typeof q.notes === 'string'
          ? q.notes
          : '',
    findings: Array.isArray(q.findings) ? (q.findings as FollowUpQuestion['findings']) : [],
  }));

  // If already in the upgraded schema, preserve all user edits verbatim
  if (
    Array.isArray(raw.userReportedItems) &&
    Array.isArray(raw.independentlyVerifiedItems) &&
    raw.completeness &&
    Array.isArray(raw.contradictions)
  ) {
    return {
      ...(raw as unknown as ProblemReport),
      input,
      followUpQuestions,
      completeness: {
        ...(raw.completeness as ProblemReport['completeness']),
        disclaimer: COMPLETENESS_DISCLAIMER,
      },
    };
  }

  // Migrate legacy report cleanly
  return analyzeProblemInput(input, {
    id: raw.id,
    projectId: raw.projectId,
    title: typeof raw.title === 'string' ? raw.title : undefined,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : undefined,
    existingFollowUps: followUpQuestions,
  });
}

function normalizeRequirement(
  raw: Record<string, unknown>,
  fallbackProjectId: string
): RequirementDnaItem | null {
  if (!raw || typeof raw.id !== 'string' || typeof raw.title !== 'string') {
    return null;
  }
  return {
    id: raw.id,
    projectId:
      typeof raw.projectId === 'string' ? raw.projectId : fallbackProjectId,
    title: raw.title,
    description: String(raw.description ?? ''),
    category:
      (raw.category as RequirementDnaItem['category']) ?? 'functional',
    relatedProblemId: String(raw.relatedProblemId ?? ''),
    supportingEvidence: String(raw.supportingEvidence ?? ''),
    evidenceLinks: Array.isArray(raw.evidenceLinks)
      ? (raw.evidenceLinks as RequirementDnaItem['evidenceLinks'])
      : [],
    dependsOnUnverifiedAssumptions: Boolean(
      raw.dependsOnUnverifiedAssumptions
    ),
    affectedUserType: String(raw.affectedUserType ?? ''),
    priority:
      (raw.priority as RequirementDnaItem['priority']) ?? 'medium',
    acceptanceCriteria: Array.isArray(raw.acceptanceCriteria)
      ? (raw.acceptanceCriteria as RequirementDnaItem['acceptanceCriteria'])
      : [],
    validationStatus:
      (raw.validationStatus as RequirementDnaItem['validationStatus']) ??
      'needs_validation',
    implementationStatus:
      (raw.implementationStatus as RequirementDnaItem['implementationStatus']) ??
      'not_started',
    createdAt:
      typeof raw.createdAt === 'string'
        ? raw.createdAt
        : new Date().toISOString(),
    updatedAt:
      typeof raw.updatedAt === 'string'
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

export function getInitialWorkspaceState(): WorkspaceState {
  const defaultProject = createDefaultProject();
  const emptyState: WorkspaceState = {
    projects: [defaultProject],
    reports: [],
    requirements: [],
    activeModule: 'problem-detective',
    activeProjectId: defaultProject.id,
    activeReportId: null,
    selectedProblemForDnaId: null,
  };

  if (typeof window === 'undefined') {
    return emptyState;
  }

  try {
    const raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) {
      return emptyState;
    }

    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    const projects =
      Array.isArray(parsed.projects) && parsed.projects.length > 0
        ? parsed.projects
        : [defaultProject];
    const reports = Array.isArray(parsed.reports)
      ? parsed.reports
          .map((r) => normalizeReport(r as unknown as Record<string, unknown>))
          .filter((r): r is ProblemReport => Boolean(r))
      : [];
    const activeProjectId = projects.some((p) => p.id === parsed.activeProjectId)
      ? (parsed.activeProjectId as string)
      : projects[0].id;
    const requirements = Array.isArray(parsed.requirements)
      ? parsed.requirements
          .map((req) =>
            normalizeRequirement(
              req as unknown as Record<string, unknown>,
              activeProjectId
            )
          )
          .filter((req): req is RequirementDnaItem => Boolean(req))
      : [];
    const activeReportId =
      typeof parsed.activeReportId === 'string' &&
      reports.some((r) => r.id === parsed.activeReportId)
        ? parsed.activeReportId
        : null;
    const activeModule: WorkspaceModule =
      parsed.activeModule === 'requirement-dna'
        ? 'requirement-dna'
        : 'problem-detective';
    const selectedProblemForDnaId =
      typeof parsed.selectedProblemForDnaId === 'string' &&
      reports.some((r) => r.id === parsed.selectedProblemForDnaId)
        ? parsed.selectedProblemForDnaId
        : null;

    return {
      projects,
      reports,
      requirements,
      activeModule,
      activeProjectId,
      activeReportId,
      selectedProblemForDnaId,
    };
  } catch {
    return emptyState;
  }
}

export function saveWorkspaceState(state: WorkspaceState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function formatReportAsMarkdown(
  report: ProblemReport,
  projectName: string
): string {
  const lines: string[] = [
    `# Problem Report: ${report.title}`,
    ``,
    `- **Problem ID:** \`${report.id}\``,
    `- **Project:** ${projectName}`,
    `- **Evidence Readiness:** ${report.readiness}`,
    `- **Validation Completeness:** ${report.completeness.percentage}% *(${report.completeness.disclaimer})*`,
    `- **Created:** ${new Date(report.createdAt).toLocaleString()}`,
    `- **Last Updated:** ${new Date(report.updatedAt).toLocaleString()}`,
    ``,
    `## Discovery Inputs`,
    `- **What problem was noticed:** ${report.input.problemStatement}`,
    `- **Who experiences it:** ${report.input.targetAudience || 'Not specified'}`,
    `- **Frequency:** ${report.input.frequency}${report.input.frequencyNotes ? ` (${report.input.frequencyNotes})` : ''}`,
    `- **Severity:** ${report.input.severity}${report.input.severityNotes ? ` (${report.input.severityNotes})` : ''}`,
    `- **Current workaround:** ${report.input.currentWorkaround || 'Not specified'}`,
    `- **Evidence classifications:** ${
      report.input.evidenceClassifications.length > 0
        ? report.input.evidenceClassifications
            .map((c) => EVIDENCE_CLASSIFICATION_LABELS[c])
            .join(', ')
        : 'None selected'
    }`,
    `- **Evidence provided:** ${report.input.evidenceProvided || 'None recorded'}`,
    ``,
    `## Contradictions Detected`,
    ...(report.contradictions.length > 0
      ? report.contradictions.map(
          (c) => `- **[${c.severity.toUpperCase()} • ${c.fields.join(' vs ')}]** ${c.description}`
        )
      : [`- _No internal contradictions detected._`]),
    ``,
    `## Independently Verified Information`,
    ...(report.independentlyVerifiedItems.length > 0
      ? report.independentlyVerifiedItems.map((v) => `- **[${v.tag}]** ${v.text}`)
      : [`- _No independently verified evidence recorded yet._`]),
    ``,
    `## User-Reported Information`,
    ...(report.userReportedItems.length > 0
      ? report.userReportedItems.map((u) => `- **[${u.tag}]** ${u.text}`)
      : [`- _None recorded._`]),
    ``,
    `## Assumptions`,
    ...(report.assumptions.length > 0
      ? report.assumptions.map((a) => `- **[UNVERIFIED • ${a.tag}]** ${a.text}`)
      : [`- _None flagged._`]),
    ``,
    `## Missing Information`,
    ...(report.missingInformation.length > 0
      ? report.missingInformation.map((m) => `- ${m}`)
      : [`- _No critical gaps flagged._`]),
    ``,
    `## Follow-Up Validation Questions & Findings`,
    ...report.followUpQuestions.flatMap((q) => {
      const qLines = [
        `- [${q.resolved ? 'x' : ' '}] ${q.question}`,
        ...(q.answer ? [`  - **Answer:** ${q.answer}`] : []),
        ...q.findings.map(
          (f) =>
            `  - **Finding [${EVIDENCE_CLASSIFICATION_LABELS[f.classification]}]:** ${f.summary}${
              f.attachment ? ` _(Attachment: ${f.attachment.name})_` : ''
            }`
        ),
      ];
      return qLines;
    }),
  ];

  return lines.join('\n');
}

export function formatRequirementsAsMarkdown(
  requirements: RequirementDnaItem[],
  reports: ProblemReport[],
  projectName: string
): string {
  const reportMap = new Map(reports.map((r) => [r.id, r]));
  const lines: string[] = [
    `# Requirement DNA Specification — ${projectName}`,
    ``,
    `- **Exported:** ${new Date().toLocaleString()}`,
    `- **Total Requirements:** ${requirements.length}`,
    ``,
  ];

  for (const req of requirements) {
    const linked = req.relatedProblemId ? reportMap.get(req.relatedProblemId) : undefined;
    lines.push(`## ${req.id}: ${req.title}`);
    lines.push(``);
    lines.push(`- **Category:** ${REQUIREMENT_CATEGORY_LABELS[req.category]}`);
    lines.push(`- **Priority:** ${REQUIREMENT_PRIORITY_LABELS[req.priority]}`);
    lines.push(`- **Validation Status:** ${VALIDATION_STATUS_LABELS[req.validationStatus]}`);
    lines.push(`- **Implementation Status:** ${IMPLEMENTATION_STATUS_LABELS[req.implementationStatus]}`);
    lines.push(
      `- **Related Problem:** ${
        req.relatedProblemId
          ? `${req.relatedProblemId}${linked ? ` (${linked.title})` : ''}`
          : 'Unlinked'
      }`
    );
    lines.push(`- **User Type Affected:** ${req.affectedUserType || 'Unspecified'}`);
    lines.push(
      `- **Depends on Unverified Assumptions:** ${req.dependsOnUnverifiedAssumptions ? 'YES — Provisional' : 'No (Independently corroborated evidence present)'}`
    );
    lines.push(``);
    lines.push(`### Description`);
    lines.push(req.description || '_No description provided._');
    lines.push(``);
    lines.push(`### Supporting Evidence`);
    lines.push(req.supportingEvidence || '_No supporting evidence recorded._`);
    lines.push(``);
    lines.push(`### Acceptance Criteria`);
    if (req.acceptanceCriteria.length === 0) {
      lines.push(`- _Missing acceptance criteria._`);
    } else {
      for (const ac of req.acceptanceCriteria) {
        lines.push(`- [ ] ${ac.text}`);
      }
    }
    lines.push(``);
  }

  return lines.join('\n');
}

export function formatRequirementsAsJson(requirements: RequirementDnaItem[]): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      module: 'PROJECT GENESIS — Requirement DNA',
      count: requirements.length,
      requirements,
    },
    null,
    2
  );
}
