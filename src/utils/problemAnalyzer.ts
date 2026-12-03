import type {
  CompletenessBreakdown,
  ContradictionItem,
  EvidenceClassification,
  EvidenceReadiness,
  FollowUpQuestion,
  FrequencyOption,
  ProblemDiscoveryInput,
  ProblemReport,
  ReportItem,
  SeverityOption,
  SupportingFinding,
} from '../types/problemDetective';

export const FREQUENCY_LABELS: Record<FrequencyOption, string> = {
  multiple_daily: 'Multiple times per day',
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly / Periodic',
  rare: 'Rare / Edge case',
  unknown: 'Unknown / Not yet measured',
};

export const SEVERITY_LABELS: Record<SeverityOption, string> = {
  critical: 'Critical — Blocks core workflow or revenue',
  high: 'High — Major friction or costly manual workaround',
  moderate: 'Moderate — Noticeable slowdown or recurring annoyance',
  low: 'Low — Minor inconvenience',
  unknown: 'Unknown — Needs impact validation',
};

export const EVIDENCE_CLASSIFICATION_LABELS: Record<EvidenceClassification, string> = {
  personal_observation: 'Personal observation',
  informal_conversation: 'Informal conversation',
  documented_interview: 'Documented interview',
  survey_result: 'Survey result',
  official_data: 'Official data',
  uploaded_document: 'Uploaded document',
  other: 'Other',
};

export const EVIDENCE_CLASSIFICATION_TIERS: Record<
  EvidenceClassification,
  'independently_verified' | 'user_reported'
> = {
  official_data: 'independently_verified',
  survey_result: 'independently_verified',
  documented_interview: 'independently_verified',
  uploaded_document: 'independently_verified',
  personal_observation: 'user_reported',
  informal_conversation: 'user_reported',
  other: 'user_reported',
};

export const COMPLETENESS_DISCLAIMER =
  'Validation completeness measures how thoroughly your inputs and follow-up checks are documented — never treat a high percentage as proof that the problem is real.';

const SPECULATIVE_PHRASES = [
  'i think',
  'i feel',
  'probably',
  'maybe',
  'might be',
  'seems like',
  'i guess',
  'everyone',
  'nobody',
  'always',
  'never',
  'obviously',
  'assume',
];

const BROAD_AUDIENCE_TERMS = ['everyone', 'anyone', 'all users', 'people', 'users', 'customers'];

const NO_EVIDENCE_PATTERNS = /^(none|n\/a|na|nothing|no evidence|not yet|tbd|\.+|-+)$/i;

const HIGH_IMPACT_PATTERNS =
  /\b(very high|extremely high|critical|severe|catastrophic|blocks? (everything|core|all|workflow|checkout|login)|revenue loss|churn|outage|data loss|unusable|massive|huge impact|major loss|hours lost daily)\b/i;

const LOW_IMPACT_PATTERNS =
  /\b(minor|cosmetic|trivial|negligible|tiny|barely noticeable|low impact|nice to have|mild annoyance)\b/i;

const HIGH_FREQ_PATTERNS =
  /\b(every day|daily|constantly|all the time|multiple times (a|per) day|every session|continuously|hourly)\b/i;

const LOW_FREQ_PATTERNS =
  /\b(rarely|once a year|seldom|hardly ever|one-off|once in a blue moon|almost never)\b/i;

export function generateProblemId(existingIds: Set<string> = new Set()): string {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
    const candidate = `PRB-${year}-${rand}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }
  return `PRB-${year}-${Date.now().toString(36).slice(-5).toUpperCase()}`;
}

export function deriveReportTitle(problemStatement: string): string {
  const cleaned = problemStatement.trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'Untitled Problem Investigation';
  const firstSentence = cleaned.split(/[.!?\n]/)[0]?.trim() || cleaned;
  if (firstSentence.length <= 64) return firstSentence;
  return `${firstSentence.slice(0, 61).trimEnd()}...`;
}

function makeItemId(prefix: string, index: number): string {
  return `${prefix}-${index}-${Math.random().toString(36).slice(2, 6)}`;
}

function containsQuantifier(text: string): boolean {
  return (
    /\d+(\.\d+)?\s*(%|percent|users|tickets|calls|minutes|mins|hours|hrs|days|times|ms|sec|\$)/i.test(
      text
    ) || /\d+/.test(text)
  );
}

function findSpeculativeLanguage(text: string): string[] {
  const lower = text.toLowerCase();
  return SPECULATIVE_PHRASES.filter((phrase) => lower.includes(phrase));
}

export function isIndependentClassification(classification: EvidenceClassification): boolean {
  return EVIDENCE_CLASSIFICATION_TIERS[classification] === 'independently_verified';
}

export function detectContradictions(
  input: ProblemDiscoveryInput,
  followUpQuestions: FollowUpQuestion[] = []
): ContradictionItem[] {
  const contradictions: ContradictionItem[] = [];
  const combinedProblemAndSeverity = `${input.problemStatement} ${input.severityNotes}`.trim();
  const combinedFreqText = `${input.problemStatement} ${input.frequencyNotes}`.trim();
  const evidenceText = input.evidenceProvided.trim();
  const lowerEvidence = evidenceText.toLowerCase();
  const hasNoEvidenceText =
    !evidenceText || NO_EVIDENCE_PATTERNS.test(evidenceText) || /\bno evidence\b|\bjust a guess\b|\bhaven't talked\b/i.test(lowerEvidence);

  // 1. Severity vs impact description contradiction
  if (
    (input.severity === 'low' || input.severity === 'moderate') &&
    HIGH_IMPACT_PATTERNS.test(combinedProblemAndSeverity)
  ) {
    contradictions.push({
      id: makeItemId('contra', 1),
      fields: ['Severity', 'Problem / Impact Notes'],
      severity: 'conflict',
      description: `Severity is set to "${SEVERITY_LABELS[input.severity]}", but your description mentions severe or high-impact consequences.`,
      resolutionHint:
        'Either update the severity rating to High/Critical or clarify which user segment actually experiences the severe impact.',
    });
  } else if (
    (input.severity === 'critical' || input.severity === 'high') &&
    LOW_IMPACT_PATTERNS.test(input.severityNotes)
  ) {
    contradictions.push({
      id: makeItemId('contra', 2),
      fields: ['Severity', 'Impact Notes'],
      severity: 'conflict',
      description: `Severity is set to "${SEVERITY_LABELS[input.severity]}", while your impact notes describe minor or low-impact friction.`,
      resolutionHint:
        'Align severity with observed user impact or document why a seemingly minor flaw causes critical downstream failure.',
    });
  }

  // 2. Frequency vs frequency notes / problem text contradiction
  if (
    (input.frequency === 'rare' || input.frequency === 'unknown') &&
    HIGH_FREQ_PATTERNS.test(combinedFreqText)
  ) {
    contradictions.push({
      id: makeItemId('contra', 3),
      fields: ['Frequency', 'Frequency Notes / Problem'],
      severity: 'conflict',
      description: `Frequency is marked "${FREQUENCY_LABELS[input.frequency]}", but the written text states it happens daily or constantly.`,
      resolutionHint:
        'Update frequency to match the observed cadence or replace absolute wording ("constantly", "every day") with measured counts.',
    });
  } else if (
    (input.frequency === 'multiple_daily' || input.frequency === 'daily') &&
    LOW_FREQ_PATTERNS.test(input.frequencyNotes)
  ) {
    contradictions.push({
      id: makeItemId('contra', 4),
      fields: ['Frequency', 'Frequency Notes'],
      severity: 'conflict',
      description: `Frequency is selected as "${FREQUENCY_LABELS[input.frequency]}", yet your notes describe it as rare or a one-off.`,
      resolutionHint: 'Clarify whether frequency applies per user or across the entire platform.',
    });
  }

  // 3. Independent evidence classification selected without actual evidence
  const independentSelected = input.evidenceClassifications.filter(isIndependentClassification);
  if (independentSelected.length > 0 && hasNoEvidenceText && !input.uploadedDocument) {
    contradictions.push({
      id: makeItemId('contra', 5),
      fields: ['Evidence Classification', 'Evidence Description'],
      severity: 'conflict',
      description: `You selected verifiable evidence (${independentSelected
        .map((c) => EVIDENCE_CLASSIFICATION_LABELS[c])
        .join(', ')}), but the evidence field states none or is empty.`,
      resolutionHint:
        'Provide the specific data, survey metrics, interview notes, or attach the document—or switch classification to Personal observation.',
    });
  }

  // 4. Uploaded document selected without file or reference
  if (
    input.evidenceClassifications.includes('uploaded_document') &&
    !input.uploadedDocument &&
    evidenceText.length < 10
  ) {
    contradictions.push({
      id: makeItemId('contra', 6),
      fields: ['Uploaded document', 'Attachment'],
      severity: 'warning',
      description:
        '"Uploaded document" is selected as an evidence source, but no file is attached or referenced.',
      resolutionHint: 'Attach a supporting file or reference the document name and excerpt.',
    });
  }

  // 5. Informal conversation vs formal interview boundary check
  const hasInformal = input.evidenceClassifications.includes('informal_conversation');
  const hasDocumentedInterview = input.evidenceClassifications.includes('documented_interview');
  if (
    hasInformal &&
    !hasDocumentedInterview &&
    /\b(formal interview|user interview|structured interview)\b/i.test(evidenceText)
  ) {
    contradictions.push({
      id: makeItemId('contra', 7),
      fields: ['Informal conversation', 'Evidence Text'],
      severity: 'warning',
      description:
        'Evidence text mentions a formal/user interview, while classification is marked "Informal conversation". Informal conversations are never treated as formal interviews unless explicitly documented.',
      resolutionHint:
        'If notes/transcripts exist, select "Documented interview" and reference the record; otherwise keep it classified as Informal conversation.',
    });
  }

  // 6. Workaround contradiction
  const lowerWorkaround = input.currentWorkaround.toLowerCase();
  if (
    /\bno workaround\b|\bnothing\b|\bnone\b/i.test(lowerWorkaround) &&
    /\b(spreadsheet|excel|manual|script|export|copy|slack|email)\b/i.test(lowerWorkaround)
  ) {
    contradictions.push({
      id: makeItemId('contra', 8),
      fields: ['Current Workaround'],
      severity: 'warning',
      description:
        'Current workaround states "none/no workaround" while also describing manual tools or steps.',
      resolutionHint: 'Document the manual workaround clearly so switching cost can be evaluated.',
    });
  }

  // 7. Follow-up findings contradiction check
  const allFindings = followUpQuestions.flatMap((q) => q.findings);
  const informalFindingClaimingFormal = allFindings.some(
    (f) =>
      f.classification === 'informal_conversation' &&
      /\bformal interview\b/i.test(f.summary)
  );
  if (informalFindingClaimingFormal) {
    contradictions.push({
      id: makeItemId('contra', 9),
      fields: ['Follow-up Findings'],
      severity: 'warning',
      description:
        'A follow-up finding is classified as "Informal conversation" while referencing a formal interview. It remains classified as user-reported.',
      resolutionHint:
        'Change the finding classification to "Documented interview" only if a recorded transcript or structured interview log exists.',
    });
  }

  return contradictions;
}

export function computeCompleteness(
  input: ProblemDiscoveryInput,
  followUpQuestions: FollowUpQuestion[]
): CompletenessBreakdown {
  let score = 0;

  // 1. Problem statement (15)
  if (input.problemStatement.trim().length >= 30) score += 15;
  else if (input.problemStatement.trim().length >= 10) score += 8;

  // 2. Audience specificity (15)
  const audience = input.targetAudience.trim();
  const isBroad =
    audience.length < 12 ||
    BROAD_AUDIENCE_TERMS.some(
      (term) => audience.toLowerCase() === term || audience.toLowerCase().startsWith(`${term} `)
    );
  if (audience && !isBroad) score += 15;
  else if (audience) score += 6;

  // 3. Frequency + baseline note (15)
  if (input.frequency !== 'unknown' && containsQuantifier(input.frequencyNotes)) score += 15;
  else if (input.frequency !== 'unknown') score += 8;

  // 4. Severity + consequence note (15)
  if (input.severity !== 'unknown' && input.severityNotes.trim().length >= 8) score += 15;
  else if (input.severity !== 'unknown') score += 8;

  // 5. Workaround (10)
  if (
    input.currentWorkaround.trim().length >= 10 &&
    !NO_EVIDENCE_PATTERNS.test(input.currentWorkaround.trim())
  ) {
    score += 10;
  }

  // 6. Evidence provided & classified (15)
  const hasEvidenceText =
    input.evidenceProvided.trim().length >= 12 &&
    !NO_EVIDENCE_PATTERNS.test(input.evidenceProvided.trim());
  if ((hasEvidenceText || input.uploadedDocument) && input.evidenceClassifications.length > 0) {
    score += 15;
  } else if (hasEvidenceText || input.evidenceClassifications.length > 0) {
    score += 7;
  }

  // 7. Follow-up validation answers & supporting findings (15)
  const totalQuestions = followUpQuestions.length;
  const answeredQuestions = followUpQuestions.filter(
    (q) => q.resolved || q.answer.trim().length >= 8 || q.findings.length > 0
  ).length;
  if (totalQuestions > 0) {
    score += Math.round((answeredQuestions / totalQuestions) * 15);
  }

  return {
    percentage: Math.min(100, Math.max(0, score)),
    answeredQuestions,
    totalQuestions,
    disclaimer: COMPLETENESS_DISCLAIMER,
  };
}

function buildReportAnalysis(
  input: ProblemDiscoveryInput,
  existingFollowUps?: FollowUpQuestion[]
) {
  const problemText = input.problemStatement.trim();
  const audienceText = input.targetAudience.trim();
  const workaroundText = input.currentWorkaround.trim();
  const evidenceText = input.evidenceProvided.trim();

  const classifications = input.evidenceClassifications;
  const independentClassifications = classifications.filter(isIndependentClassification);
  const userReportedClassifications = classifications.filter((c) => !isIndependentClassification(c));

  const hasRealEvidenceText =
    evidenceText.length >= 12 && !NO_EVIDENCE_PATTERNS.test(evidenceText);
  const hasAttachedDoc = Boolean(input.uploadedDocument);

  const userReportedItems: ReportItem[] = [];
  const independentlyVerifiedItems: ReportItem[] = [];
  const assumptions: ReportItem[] = [];
  const missingInformation: string[] = [];

  // Process attached follow-up findings as well
  const allFindings: SupportingFinding[] = (existingFollowUps ?? []).flatMap(
    (q) => q.findings
  );
  const independentFindings = allFindings.filter((f) =>
    isIndependentClassification(f.classification)
  );
  const userReportedFindings = allFindings.filter(
    (f) => !isIndependentClassification(f.classification)
  );

  // 1. Evidence Classification & Confidence Partitioning
  // Strict rule: informal_conversation is NEVER treated as documented_interview / verified.
  if (
    independentClassifications.length > 0 &&
    (hasRealEvidenceText || hasAttachedDoc)
  ) {
    for (const cls of independentClassifications) {
      if (cls === 'uploaded_document' && !hasAttachedDoc && !hasRealEvidenceText) continue;
      const detail =
        cls === 'uploaded_document' && input.uploadedDocument
          ? `Attached document "${input.uploadedDocument.name}" (${Math.max(
              1,
              Math.round(input.uploadedDocument.sizeBytes / 1024)
            )} KB)${hasRealEvidenceText ? ` — ${evidenceText}` : ''}`
          : evidenceText;

      independentlyVerifiedItems.push({
        id: makeItemId('ver', independentlyVerifiedItems.length + 1),
        tag: EVIDENCE_CLASSIFICATION_LABELS[cls],
        tier: 'independently_verified',
        classification: cls,
        text: detail,
      });
    }
  }

  for (const finding of independentFindings) {
    const label = EVIDENCE_CLASSIFICATION_LABELS[finding.classification];
    independentlyVerifiedItems.push({
      id: makeItemId('ver-f', independentlyVerifiedItems.length + 1),
      tag: `Validation Finding • ${label}`,
      tier: 'independently_verified',
      classification: finding.classification,
      text: `${finding.summary}${
        finding.attachment ? ` [File: ${finding.attachment.name}]` : ''
      }${finding.reference ? ` (Ref: ${finding.reference})` : ''}`,
    });
  }

  if (userReportedClassifications.length > 0) {
    for (const cls of userReportedClassifications) {
      const label =
        cls === 'other' && input.evidenceOtherDescription?.trim()
          ? `Other (${input.evidenceOtherDescription.trim()})`
          : EVIDENCE_CLASSIFICATION_LABELS[cls];
      userReportedItems.push({
        id: makeItemId('usr', userReportedItems.length + 1),
        tag: label,
        tier: 'user_reported',
        classification: cls,
        text: hasRealEvidenceText
          ? `Self-reported via ${label.toLowerCase()}: "${evidenceText}"`
          : `Classified as ${label.toLowerCase()} without primary external records attached.`,
      });
    }
  } else if (hasRealEvidenceText && independentClassifications.length === 0) {
    userReportedItems.push({
      id: makeItemId('usr', userReportedItems.length + 1),
      tag: 'Unclassified User Report',
      tier: 'user_reported',
      text: `User-reported evidence note (source type not selected): "${evidenceText}"`,
    });
  }

  for (const finding of userReportedFindings) {
    const label =
      finding.classification === 'other' && finding.otherLabel?.trim()
        ? `Other (${finding.otherLabel.trim()})`
        : EVIDENCE_CLASSIFICATION_LABELS[finding.classification];
    userReportedItems.push({
      id: makeItemId('usr-f', userReportedItems.length + 1),
      tag: `Validation Finding • ${label}`,
      tier: 'user_reported',
      classification: finding.classification,
      text: `${finding.summary}${finding.reference ? ` (Ref: ${finding.reference})` : ''}`,
    });
  }

  // Always capture the core problem description under User-Reported if not yet corroborated
  if (independentlyVerifiedItems.length === 0) {
    assumptions.push({
      id: makeItemId('assump', 1),
      tag: 'Uncorroborated Problem Hypothesis',
      tier: 'assumption',
      text: `Problem statement ("${deriveReportTitle(
        problemText
      )}") currently relies on user-reported input or intuition without independently verified evidence.`,
    });
  }

  // Speculative language check
  const speculativeHits = findSpeculativeLanguage(`${problemText} ${evidenceText}`);
  if (speculativeHits.length > 0) {
    assumptions.push({
      id: makeItemId('assump', 2),
      tag: 'Speculative Phrasing',
      tier: 'assumption',
      text: `Input uses qualifiers (${speculativeHits
        .slice(0, 3)
        .map((p) => `"${p}"`)
        .join(', ')}) that indicate estimation rather than observed measurement.`,
    });
  }

  // 2. Audience Evaluation
  const lowerAudience = audienceText.toLowerCase();
  const isBroadAudience =
    audienceText.length < 12 ||
    BROAD_AUDIENCE_TERMS.some(
      (term) => lowerAudience === term || lowerAudience.startsWith(`${term} `)
    );

  if (!audienceText) {
    missingInformation.push('Specific user segment or role experiencing this problem is missing.');
  } else if (isBroadAudience) {
    assumptions.push({
      id: makeItemId('assump', 3),
      tag: 'Broad Cohort Assumption',
      tier: 'assumption',
      text: `Target group "${audienceText}" is broadly stated; specific role, tier, or trigger conditions are assumed.`,
    });
    missingInformation.push('Narrow target cohort definition (role, workflow stage, or environment).');
  } else {
    userReportedItems.push({
      id: makeItemId('usr', userReportedItems.length + 1),
      tag: 'Reported Cohort',
      tier: 'user_reported',
      text: `Target group described as: ${audienceText}.`,
    });
  }

  // 3. Frequency Evaluation
  const freqNote = input.frequencyNotes.trim();
  if (input.frequency === 'unknown') {
    missingInformation.push('Measured occurrence frequency across the affected cohort.');
  } else {
    userReportedItems.push({
      id: makeItemId('usr', userReportedItems.length + 1),
      tag: 'Reported Frequency',
      tier: 'user_reported',
      text: `${FREQUENCY_LABELS[input.frequency]}${freqNote ? ` — ${freqNote}` : ''}.`,
    });
    if (!containsQuantifier(freqNote) && independentlyVerifiedItems.length === 0) {
      assumptions.push({
        id: makeItemId('assump', 4),
        tag: 'Unmeasured Frequency',
        tier: 'assumption',
        text: `Frequency "${FREQUENCY_LABELS[input.frequency]}" is an estimate until backed by quantitative counts or event logs.`,
      });
      missingInformation.push('Quantitative occurrence baseline (e.g., events per week or % of sessions).');
    }
  }

  // 4. Severity Evaluation
  const sevNote = input.severityNotes.trim();
  if (input.severity === 'unknown') {
    missingInformation.push('Validated severity and measurable impact when the problem occurs.');
  } else {
    userReportedItems.push({
      id: makeItemId('usr', userReportedItems.length + 1),
      tag: 'Reported Severity',
      tier: 'user_reported',
      text: `${SEVERITY_LABELS[input.severity]}${sevNote ? ` — ${sevNote}` : ''}.`,
    });
    if (!sevNote) {
      missingInformation.push('Concrete impact consequence (time lost, abandonment rate, or financial cost).');
    }
  }

  // 5. Workaround Evaluation
  if (!workaroundText || NO_EVIDENCE_PATTERNS.test(workaroundText)) {
    missingInformation.push('How affected users currently cope with or bypass the problem.');
  } else {
    userReportedItems.push({
      id: makeItemId('usr', userReportedItems.length + 1),
      tag: 'Reported Workaround',
      tier: 'user_reported',
      text: workaroundText,
    });
  }

  // 6. Missing Evidence Gaps
  if (!hasRealEvidenceText && !hasAttachedDoc) {
    missingInformation.push(
      'Primary-source evidence (official data, survey results, documented interview logs, or uploaded records).'
    );
  } else if (independentClassifications.length === 0 && independentFindings.length === 0) {
    missingInformation.push(
      'Independent corroboration beyond personal observation or informal conversations.'
    );
  }

  if (!containsQuantifier(`${problemText} ${evidenceText} ${freqNote} ${sevNote}`)) {
    missingInformation.push('Sample size or scale (how many users, tickets, or sessions were observed).');
  }

  // 7. Follow-up Questions (preserve existing answers & findings on re-evaluation!)
  let followUpQuestions: FollowUpQuestion[];
  if (existingFollowUps && existingFollowUps.length > 0) {
    followUpQuestions = existingFollowUps;
  } else {
    followUpQuestions = [];
    if (independentClassifications.length === 0) {
      followUpQuestions.push({
        id: makeItemId('q', 1),
        question:
          'What official data, survey responses, or documented interviews can you gather to verify this beyond personal observation or informal chats?',
        rationale:
          'Informal conversations and personal observations are valuable signals, not independent verification.',
        resolved: false,
        answer: '',
        findings: [],
      });
    }

    if (isBroadAudience || !audienceText) {
      followUpQuestions.push({
        id: makeItemId('q', 2),
        question:
          'Which exact role, plan tier, or workflow condition experiences this problem—and who is unaffected?',
        rationale: 'Scopes the problem cleanly before defining requirements.',
        resolved: false,
        answer: '',
        findings: [],
      });
    }

    if (input.frequency === 'unknown' || !containsQuantifier(freqNote)) {
      followUpQuestions.push({
        id: makeItemId('q', 3),
        question:
          'How often does this happen in measurable numbers (occurrences per week or % of attempts)?',
        rationale: 'Replaces rough frequency estimates with a testable baseline.',
        resolved: false,
        answer: '',
        findings: [],
      });
    }

    if (input.severity === 'unknown' || !sevNote) {
      followUpQuestions.push({
        id: makeItemId('q', 4),
        question:
          'What measurable penalty occurs when users hit this issue (time lost, task abandonment, or revenue impact)?',
        rationale: 'Determines whether the friction justifies building dedicated software.',
        resolved: false,
        answer: '',
        findings: [],
      });
    }

    if (!workaroundText || NO_EVIDENCE_PATTERNS.test(workaroundText)) {
      followUpQuestions.push({
        id: makeItemId('q', 5),
        question:
          'What manual steps, spreadsheets, or alternative tools are users relying on today?',
        rationale: 'Existing workarounds reveal true urgency and switching constraints.',
        resolved: false,
        answer: '',
        findings: [],
      });
    }

    followUpQuestions.push({
      id: makeItemId('q', 6),
      question:
        'What specific evidence or observation would falsify your hypothesis that this problem is worth solving?',
      rationale: 'Protects against confirmation bias during validation.',
      resolved: false,
      answer: '',
      findings: [],
    });
  }

  // 8. Contradiction Detection
  const contradictions = detectContradictions(input, followUpQuestions);

  // 9. Completeness Breakdown (never equates completeness to proof)
  const completeness = computeCompleteness(input, followUpQuestions);

  // 10. Evidence Readiness
  const hasConflicts = contradictions.some((c) => c.severity === 'conflict');
  let readiness: EvidenceReadiness = 'Unverified Hypothesis';
  let readinessReason =
    'Only unverified assumptions or minimal signals are present. Gather primary observations or independent data before treating this as validated.';

  if (
    independentlyVerifiedItems.length > 0 &&
    !hasConflicts &&
    !isBroadAudience &&
    input.frequency !== 'unknown' &&
    input.severity !== 'unknown'
  ) {
    readiness = 'Independently Corroborated';
    readinessReason =
      'Independently verified evidence sources and scoped problem parameters are recorded with no unresolved field conflicts.';
  } else if (independentlyVerifiedItems.length > 0) {
    readiness = 'Partially Corroborated';
    readinessReason = hasConflicts
      ? 'Verifiable evidence is attached, but conflicting answers were detected and must be reconciled.'
      : 'Verifiable evidence is attached, though scope, frequency, or impact details still have open gaps.';
  } else if (userReportedItems.length >= 2) {
    readiness = 'User-Reported Signal';
    readinessReason =
      'Structured user-reported observations or informal conversations exist, but no independently verified evidence has been attached yet.';
  }

  return {
    readiness,
    readinessReason,
    completeness,
    userReportedItems,
    independentlyVerifiedItems,
    assumptions,
    missingInformation,
    contradictions,
    followUpQuestions,
  };
}

export function analyzeProblemInput(
  input: ProblemDiscoveryInput,
  options: {
    id?: string;
    projectId: string;
    title?: string;
    createdAt?: string;
    existingIds?: Set<string>;
    existingFollowUps?: FollowUpQuestion[];
  }
): ProblemReport {
  const now = new Date().toISOString();
  const id = options.id ?? generateProblemId(options.existingIds);
  const title = options.title?.trim() || deriveReportTitle(input.problemStatement);

  const analysis = buildReportAnalysis(input, options.existingFollowUps);

  return {
    id,
    projectId: options.projectId,
    title,
    createdAt: options.createdAt ?? now,
    updatedAt: now,
    readiness: analysis.readiness,
    readinessReason: analysis.readinessReason,
    completeness: analysis.completeness,
    input: { ...input },
    userReportedItems: analysis.userReportedItems,
    independentlyVerifiedItems: analysis.independentlyVerifiedItems,
    assumptions: analysis.assumptions,
    missingInformation: analysis.missingInformation,
    contradictions: analysis.contradictions,
    followUpQuestions: analysis.followUpQuestions,
  };
}

export function refreshReportDerivedMetrics(report: ProblemReport): ProblemReport {
  const completeness = computeCompleteness(report.input, report.followUpQuestions);
  const contradictions = detectContradictions(report.input, report.followUpQuestions);
  return {
    ...report,
    completeness,
    contradictions,
    updatedAt: new Date().toISOString(),
  };
}
