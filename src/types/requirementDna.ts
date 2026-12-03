import type { EvidenceConfidenceTier } from './problemDetective';

export type RequirementCategory =
  | 'functional'
  | 'non_functional'
  | 'performance'
  | 'security'
  | 'usability';

export type RequirementPriority = 'critical' | 'high' | 'medium' | 'low';

export type RequirementValidationStatus =
  | 'needs_validation'
  | 'partially_validated'
  | 'validated'
  | 'blocked_by_assumptions';

export type RequirementImplementationStatus =
  | 'not_started'
  | 'in_design'
  | 'in_progress'
  | 'implemented'
  | 'deferred';

export interface AcceptanceCriterion {
  id: string;
  text: string;
}

export interface RequirementEvidenceLink {
  id: string;
  sourceLabel: string;
  text: string;
  tier: EvidenceConfidenceTier;
}

export interface RequirementDnaItem {
  id: string; // REQ-001, REQ-002...
  projectId: string;
  title: string;
  description: string;
  category: RequirementCategory;
  relatedProblemId: string;
  supportingEvidence: string;
  evidenceLinks: RequirementEvidenceLink[];
  dependsOnUnverifiedAssumptions: boolean;
  affectedUserType: string;
  priority: RequirementPriority;
  acceptanceCriteria: AcceptanceCriterion[];
  validationStatus: RequirementValidationStatus;
  implementationStatus: RequirementImplementationStatus;
  createdAt: string;
  updatedAt: string;
}

export type QualityIssueCode =
  | 'missing_problem'
  | 'missing_evidence'
  | 'vague_description'
  | 'missing_acceptance_criteria'
  | 'unverified_assumptions_only'
  | 'possible_duplicate';

export interface RequirementQualityIssue {
  id: string;
  requirementId: string;
  code: QualityIssueCode;
  severity: 'error' | 'warning';
  title: string;
  message: string;
  suggestion: string;
}

export interface RequirementQualitySummary {
  total: number;
  passingCount: number;
  issuesCount: number;
  byRequirement: Record<string, RequirementQualityIssue[]>;
}
