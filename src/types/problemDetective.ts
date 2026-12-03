export type FrequencyOption =
  | 'multiple_daily'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'rare'
  | 'unknown';

export type SeverityOption =
  | 'critical'
  | 'high'
  | 'moderate'
  | 'low'
  | 'unknown';

export type EvidenceClassification =
  | 'personal_observation'
  | 'informal_conversation'
  | 'documented_interview'
  | 'survey_result'
  | 'official_data'
  | 'uploaded_document'
  | 'other';

export type EvidenceConfidenceTier =
  | 'user_reported'
  | 'independently_verified'
  | 'assumption';

export type EvidenceReadiness =
  | 'Unverified Hypothesis'
  | 'User-Reported Signal'
  | 'Partially Corroborated'
  | 'Independently Corroborated';

export interface AttachedDocumentMeta {
  name: string;
  sizeBytes: number;
  type: string;
  excerpt?: string;
}

export interface SupportingFinding {
  id: string;
  classification: EvidenceClassification;
  otherLabel?: string;
  summary: string;
  reference?: string;
  attachment?: AttachedDocumentMeta;
  createdAt: string;
}

export interface ProblemDiscoveryInput {
  problemStatement: string;
  targetAudience: string;
  frequency: FrequencyOption;
  frequencyNotes: string;
  severity: SeverityOption;
  severityNotes: string;
  currentWorkaround: string;
  evidenceProvided: string;
  evidenceClassifications: EvidenceClassification[];
  evidenceOtherDescription?: string;
  uploadedDocument?: AttachedDocumentMeta | null;
}

export interface ReportItem {
  id: string;
  text: string;
  tag: string;
  tier: EvidenceConfidenceTier;
  classification?: EvidenceClassification;
}

export interface ContradictionItem {
  id: string;
  fields: string[];
  severity: 'warning' | 'conflict';
  description: string;
  resolutionHint: string;
}

export interface FollowUpQuestion {
  id: string;
  question: string;
  rationale: string;
  resolved: boolean;
  answer: string;
  findings: SupportingFinding[];
}

export interface CompletenessBreakdown {
  percentage: number;
  answeredQuestions: number;
  totalQuestions: number;
  disclaimer: string;
}

export interface ProblemReport {
  id: string; // Unique ID e.g. PRB-2026-XXXX
  projectId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  readiness: EvidenceReadiness;
  readinessReason: string;
  completeness: CompletenessBreakdown;
  input: ProblemDiscoveryInput;
  userReportedItems: ReportItem[];
  independentlyVerifiedItems: ReportItem[];
  assumptions: ReportItem[];
  missingInformation: string[];
  contradictions: ContradictionItem[];
  followUpQuestions: FollowUpQuestion[];
}

export interface GenesisProject {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

import type { RequirementDnaItem } from './requirementDna';

export type WorkspaceModule = 'problem-detective' | 'requirement-dna';

export interface WorkspaceState {
  projects: GenesisProject[];
  reports: ProblemReport[];
  requirements: RequirementDnaItem[];
  activeModule: WorkspaceModule;
  activeProjectId: string;
  activeReportId: string | null;
  selectedProblemForDnaId: string | null;
}
