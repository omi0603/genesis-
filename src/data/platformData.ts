export interface WorkflowStage {
  id: string;
  step: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  accent: 'violet' | 'blue';
  artifactTitle: string;
  artifactTag: string;
  summary: string;
  metrics: { label: string; value: string }[];
  evidenceLines: string[];
}

export const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 'discover',
    step: '01',
    title: 'Problem Detective',
    shortTitle: 'Discover',
    subtitle: 'Ingest real-world friction & isolate root causes',
    accent: 'violet',
    artifactTitle: 'CLUSTER-409 // Checkout Auth Timeout',
    artifactTag: 'Verified Root Cause',
    summary:
      'Correlates 1,420 support tickets, session replays, and P99 latency spikes to separate superficial UI symptoms from underlying token-refresh race conditions.',
    metrics: [
      { label: 'Evidence Confidence', value: '96.4%' },
      { label: 'Impacted Sessions', value: '14.2%' },
      { label: 'Noise Filtered', value: '88%' },
    ],
    evidenceLines: [
      'Signal: 412 Zendesk tickets tagged "payment stuck on spinner"',
      'Trace: OAuth refresh lock contention under concurrent cart mutations',
      'Verdict: Validated structural bottleneck — high retention impact',
    ],
  },
  {
    id: 'dna',
    step: '02',
    title: 'Requirement DNA',
    shortTitle: 'Specify',
    subtitle: 'Compile evidence into traceable requirements',
    accent: 'blue',
    artifactTitle: 'REQ-DNA-118 // Idempotent Token Queue',
    artifactTag: 'Traceable Spec',
    summary:
      'Transforms validated problem clusters into versioned functional contracts, edge-case invariants, and acceptance criteria linked back to raw evidence.',
    metrics: [
      { label: 'Evidence Links', value: '18 nodes' },
      { label: 'Edge Cases Mapped', value: '12' },
      { label: 'Ambiguity Score', value: '0.02' },
    ],
    evidenceLines: [
      'REQ-01: Deduplicate concurrent refresh requests per session ID',
      'INV-04: Zero dropped cart payloads during 401 -> 200 retry window',
      'TEST-09: Deterministic replay under 300ms packet loss simulation',
    ],
  },
  {
    id: 'counterfactual',
    step: '03',
    title: 'Counterfactual Builder',
    shortTitle: 'Simulate',
    subtitle: 'Evaluate architectural futures before coding',
    accent: 'violet',
    artifactTitle: 'SIM-B // Edge Mutex vs. Optimistic Lease',
    artifactTag: 'Architecture Selected',
    summary:
      'Models candidate system designs against real traffic distributions, surfacing latency trade-offs, operational complexity, and failure blast radius.',
    metrics: [
      { label: 'Projected P99', value: '42 ms' },
      { label: 'Infra Overhead', value: '+$18/mo' },
      { label: 'Failure Resilience', value: '99.98%' },
    ],
    evidenceLines: [
      'Option A (Client Retry): Fails under multi-tab race — rejected',
      'Option B (Single-Flight Edge Lease): Eliminates lock storm — selected',
      'Risk Note: Requires bounded 1.5s TTL fallback on Redis degradation',
    ],
  },
  {
    id: 'builder',
    step: '04',
    title: 'Application Builder',
    shortTitle: 'Build',
    subtitle: 'Generate modular, spec-verified software',
    accent: 'blue',
    artifactTitle: 'PR #214 // auth/singleFlightLease.ts',
    artifactTag: 'Contract Verified',
    summary:
      'Scaffolds typed interfaces, service boundaries, and contract tests where every module carries an immutable reference to its Requirement DNA node.',
    metrics: [
      { label: 'Contract Coverage', value: '100%' },
      { label: 'Type Safety', value: 'Strict' },
      { label: 'Spec Drift', value: '0 lines' },
    ],
    evidenceLines: [
      'Generated: packages/auth/src/singleFlightLease.ts (148 LOC)',
      'Verified: 12/12 invariant tests mapped to REQ-DNA-118',
      'Boundary: Zero breaking schema changes to Checkout API v2',
    ],
  },
  {
    id: 'impact',
    step: '05',
    title: 'Real-World Impact Monitor',
    shortTitle: 'Verify',
    subtitle: 'Measure outcome delta against prediction',
    accent: 'violet',
    artifactTitle: 'IMPACT-LIVE // Post-Release Telemetry',
    artifactTag: 'Outcome Confirmed',
    summary:
      'Tracks production behavior against the original problem hypothesis, confirming measurable friction reduction and triggering new investigations if regressions appear.',
    metrics: [
      { label: 'Checkout Recovery', value: '+11.8%' },
      { label: 'Ticket Drop', value: '-89%' },
      { label: 'Model Accuracy', value: '94.1%' },
    ],
    evidenceLines: [
      'Predicted Drop-off Reduction: 11.2% | Observed: 11.8% (+0.6%)',
      'Support Escalations: 412/wk -> 44/wk within 7 days of rollout',
      'Loop Status: Evidence hypothesis confirmed; baseline updated',
    ],
  },
];

export interface DetectiveCase {
  id: string;
  label: string;
  domain: string;
  severity: 'Critical' | 'High';
  confidence: number;
  signalCount: string;
  symptom: string;
  rootCause: string;
  affectedCohort: string;
  signals: { source: string; count: string; excerpt: string }[];
}

export const DETECTIVE_CASES: DetectiveCase[] = [
  {
    id: 'onboarding-stall',
    label: 'Workspace Sync Stall',
    domain: 'B2B Collaboration',
    severity: 'Critical',
    confidence: 97,
    signalCount: '2,184 signals',
    symptom: 'Users report "blank dashboard after invite acceptance" across Chrome & Safari.',
    rootCause:
      'Permission propagation webhook lags 4.2s behind client redirect, causing initial GraphQL hydration to cache an empty tenant state.',
    affectedCohort: '31% of new enterprise teams on first login',
    signals: [
      {
        source: 'Session Replay',
        count: '890 events',
        excerpt: 'Users refresh 3.4x within first 20 seconds before abandoning setup.',
      },
      {
        source: 'Support Logs',
        count: '318 tickets',
        excerpt: '"Invited my whole team and everyone sees an empty workspace."',
      },
      {
        source: 'API Telemetry',
        count: '976 traces',
        excerpt: 'GET /v2/tenant-bootstrap returns 200 [] before IAM role write commits.',
      },
    ],
  },
  {
    id: 'billing-drift',
    label: 'Seat Proration Drift',
    domain: 'FinOps & Billing',
    severity: 'High',
    confidence: 93,
    signalCount: '1,042 signals',
    symptom: 'Finance admins dispute mid-cycle invoices as "higher than active seat count."',
    rootCause:
      'Deprovisioned SSO users remain marked billable until nightly cron reconciliation rather than atomic SCIM revocation.',
    affectedCohort: '18% of mid-market annual accounts',
    signals: [
      {
        source: 'Billing Disputes',
        count: '146 cases',
        excerpt: 'Chargeback risk flagged on 24 accounts over phantom seat overages.',
      },
      {
        source: 'SCIM Audit',
        count: '612 events',
        excerpt: 'Okta deprovision webhook acknowledged 202, ledger update deferred 19h.',
      },
      {
        source: 'Churn Interviews',
        count: '284 notes',
        excerpt: '"We never know if our invoice matches our real headcount."',
      },
    ],
  },
  {
    id: 'search-latency',
    label: 'Faceted Search Collapse',
    domain: 'Developer Platform',
    severity: 'High',
    confidence: 95,
    signalCount: '3,410 signals',
    symptom: 'Engineers abandon internal catalog search when filtering by >2 tags.',
    rootCause:
      'Unindexed JSONB intersection triggers sequential table scans whenever combined facet cardinality exceeds 10k rows.',
    affectedCohort: '44% of power users querying >1,000 services',
    signals: [
      {
        source: 'Query Profiler',
        count: '2,100 slow',
        excerpt: 'P95 jumps from 68ms (1 tag) to 3,840ms (3+ tags).',
      },
      {
        source: 'CLI Feedback',
        count: '490 entries',
        excerpt: '"Faster to grep the monorepo than wait for the catalog UI."',
      },
      {
        source: 'Exit Funnel',
        count: '820 sessions',
        excerpt: '62% session termination immediately after third facet click.',
      },
    ],
  },
];

export interface RequirementGene {
  id: string;
  code: string;
  type: 'Functional' | 'Invariant' | 'Boundary' | 'Acceptance';
  title: string;
  sourceEvidence: string;
  confidence: string;
  specification: string;
  verificationRule: string;
}

export const REQUIREMENT_GENES: RequirementGene[] = [
  {
    id: 'gene-1',
    code: 'DNA-01.A',
    type: 'Functional',
    title: 'Atomic Tenant Hydration Barrier',
    sourceEvidence: 'CLUSTER-204 • 976 API Traces',
    confidence: '97.2%',
    specification:
      'Block initial workspace snapshot caching until IAM membership projection reaches read-your-own-writes consistency.',
    verificationRule: 'assert(bootstrapState.roleCommitVersion >= inviteAck.commitVersion)',
  },
  {
    id: 'gene-2',
    code: 'DNA-01.B',
    type: 'Invariant',
    title: 'Zero Empty-State False Positives',
    sourceEvidence: 'Session Replay • 890 Refresh Loops',
    confidence: '95.8%',
    specification:
      'Never render zero-data onboarding graphics while projection status is PROVISIONING; display deterministic sync state with SSE completion.',
    verificationRule: 'expect(ui.state).not.toBe("EMPTY_WORKSPACE") when projection.pending === true',
  },
  {
    id: 'gene-3',
    code: 'DNA-01.C',
    type: 'Boundary',
    title: 'Bounded Sync Timeout Fallback',
    sourceEvidence: 'SRE P99 Envelope • SLA Spec',
    confidence: '94.0%',
    specification:
      'If SSE projection confirmation exceeds 2,500ms, degrade gracefully to exponential polling with explicit diagnostic correlation ID.',
    verificationRule: 'timeout(2500).triggers("FALLBACK_POLL_WITH_CORRELATION_ID")',
  },
  {
    id: 'gene-4',
    code: 'DNA-01.D',
    type: 'Acceptance',
    title: 'First-Login Time-to-Value Target',
    sourceEvidence: 'Cohort Funnel • 31% Drop-off',
    confidence: '96.4%',
    specification:
      '99% of newly invited enterprise seats must resolve hydrated workspace resources within 600ms of redirect.',
    verificationRule: 'slo(p99_hydration_ms <= 600 && zero_manual_refresh_rate >= 0.99)',
  },
];

export interface CounterfactualScenario {
  id: string;
  name: string;
  badge: string;
  recommended: boolean;
  summary: string;
  latencyP99: string;
  monthlyCost: string;
  complexity: string;
  blastRadius: string;
  tradeoffs: { label: string; score: number; detail: string }[];
  failureMode: string;
}

export const COUNTERFACTUAL_SCENARIOS: CounterfactualScenario[] = [
  {
    id: 'cf-polling',
    name: 'Scenario A: Client-Side Retry Polling',
    badge: 'Low Effort • Higher Risk',
    recommended: false,
    summary:
      'Frontend polls bootstrap endpoint every 500ms until non-empty tenant array appears.',
    latencyP99: '1,950 ms',
    monthlyCost: '$12 / mo',
    complexity: 'Low (2 files)',
    blastRadius: 'Thundering herd on burst team invites',
    tradeoffs: [
      { label: 'User Experience', score: 54, detail: 'Noticeable flicker & variable wait' },
      { label: 'Operational Safety', score: 48, detail: 'Ambiguous when tenant truly has 0 items' },
      { label: 'Cost Efficiency', score: 85, detail: 'Minimal infra footprint' },
    ],
    failureMode: 'Legitimate new empty workspaces spin for 10s before timing out.',
  },
  {
    id: 'cf-projection',
    name: 'Scenario B: Versioned Sync Token + SSE Barrier',
    badge: 'Recommended Counterfactual',
    recommended: true,
    summary:
      'Invite acceptance returns a monotonic commit token; bootstrap awaits exact projection watermark via lightweight SSE.',
    latencyP99: '210 ms',
    monthlyCost: '$38 / mo',
    complexity: 'Moderate (5 files)',
    blastRadius: 'Isolated to invite-accept route',
    tradeoffs: [
      { label: 'User Experience', score: 96, detail: 'Deterministic single-paint load' },
      { label: 'Operational Safety', score: 94, detail: 'Distinguishes sync lag from empty state' },
      { label: 'Cost Efficiency', score: 88, detail: 'Sub-millisecond Redis watermark check' },
    ],
    failureMode: 'Graceful fallback to watermarked HTTP poll if corporate proxy drops SSE.',
  },
  {
    id: 'cf-synchronous',
    name: 'Scenario C: Synchronous Distributed Lock',
    badge: 'High Coupling',
    recommended: false,
    summary:
      'Force IAM service, billing ledger, and workspace DB into a synchronous 2PC transaction on invite click.',
    latencyP99: '890 ms',
    monthlyCost: '$140 / mo',
    complexity: 'High (14 files)',
    blastRadius: 'Billing outage blocks all workspace logins',
    tradeoffs: [
      { label: 'User Experience', score: 78, detail: 'Slower redirect under cross-region load' },
      { label: 'Operational Safety', score: 41, detail: 'Tight coupling across 3 core domains' },
      { label: 'Cost Efficiency', score: 52, detail: 'Requires dedicated coordinator state' },
    ],
    failureMode: 'Cascading login failures whenever downstream billing API degrades.',
  },
];

export interface BuilderArtifact {
  id: string;
  filePath: string;
  language: string;
  dnaRef: string;
  description: string;
  code: string;
}

export const BUILDER_ARTIFACTS: BuilderArtifact[] = [
  {
    id: 'contract',
    filePath: 'packages/contracts/src/tenantBootstrap.ts',
    language: 'TypeScript',
    dnaRef: 'DNA-01.A • DNA-01.C',
    description: 'Typed boundary contract enforcing monotonic commit watermark verification.',
    code: `export interface BootstrapRequest {
  tenantId: string;
  requiredCommitVersion: number;
  correlationId: string;
}

export type BootstrapResolution =
  | { status: 'HYDRATED'; commitVersion: number; workspaces: WorkspaceSummary[] }
  | { status: 'PROVISIONING'; retryAfterMs: number; correlationId: string };

export function isConsistencySatisfied(
  observedVersion: number,
  requiredVersion: number
): boolean {
  return observedVersion >= requiredVersion;
}`,
  },
  {
    id: 'service',
    filePath: 'services/iam/src/waitForProjection.ts',
    language: 'TypeScript',
    dnaRef: 'DNA-01.B • Scenario B',
    description: 'Deterministic projection barrier with bounded 2,500ms fallback guard.',
    code: `export async function awaitTenantProjection(
  watermarkStore: WatermarkReader,
  req: BootstrapRequest,
  timeoutMs = 2500
): Promise<'READY' | 'FALLBACK_POLL'> {
  const current = await watermarkStore.getVersion(req.tenantId);
  if (current >= req.requiredCommitVersion) {
    return 'READY';
  }

  return watermarkStore.waitUntilVersion(
    req.tenantId,
    req.requiredCommitVersion,
    timeoutMs
  );
}`,
  },
  {
    id: 'tests',
    filePath: 'services/iam/__tests__/projectionBarrier.spec.ts',
    language: 'Vitest',
    dnaRef: 'DNA-01.D • Invariant Suite',
    description: 'Auto-synthesized acceptance suite directly bound to Requirement DNA assertions.',
    code: `describe('DNA-01 // Atomic Tenant Hydration Barrier', () => {
  it('never caches empty workspace while projection lags', async () => {
    const store = createMockWatermark({ initialVersion: 11, targetVersion: 12, lagMs: 180 });
    const result = await awaitTenantProjection(store, {
      tenantId: 'org_92a',
      requiredCommitVersion: 12,
      correlationId: 'corr_881f',
    });

    expect(result).toBe('READY');
    expect(store.readCount()).toBeLessThanOrEqual(2);
  });
});`,
  },
];

export interface ImpactMetricSeries {
  timeframe: '7d' | '30d' | '90d';
  label: string;
  kpis: {
    title: string;
    value: string;
    delta: string;
    predicted: string;
    positive: boolean;
  }[];
  chartPoints: number[];
  baselinePoints: number[];
  xLabels: string[];
}

export const IMPACT_SERIES: Record<'7d' | '30d' | '90d', ImpactMetricSeries> = {
  '7d': {
    timeframe: '7d',
    label: 'Last 7 Days',
    kpis: [
      {
        title: 'First-Login Activation',
        value: '94.6%',
        delta: '+25.8%',
        predicted: 'Predicted: 93.0%',
        positive: true,
      },
      {
        title: 'Onboarding Support Tickets',
        value: '28 / wk',
        delta: '-91.2%',
        predicted: 'Predicted: -85.0%',
        positive: true,
      },
      {
        title: 'Hydration P99 Latency',
        value: '198 ms',
        delta: '-95.3%',
        predicted: 'Target: <= 600 ms',
        positive: true,
      },
      {
        title: 'Evidence Prediction Fit',
        value: '96.1%',
        delta: '+1.6% vs model',
        predicted: 'Calibrated',
        positive: true,
      },
    ],
    chartPoints: [68, 71, 79, 88, 92, 94, 95],
    baselinePoints: [69, 68, 69, 68, 69, 68, 69],
    xLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  '30d': {
    timeframe: '30d',
    label: 'Last 30 Days',
    kpis: [
      {
        title: 'First-Login Activation',
        value: '95.2%',
        delta: '+26.4%',
        predicted: 'Predicted: 93.0%',
        positive: true,
      },
      {
        title: 'Onboarding Support Tickets',
        value: '104 / mo',
        delta: '-89.4%',
        predicted: 'Predicted: -85.0%',
        positive: true,
      },
      {
        title: 'Hydration P99 Latency',
        value: '204 ms',
        delta: '-95.1%',
        predicted: 'Target: <= 600 ms',
        positive: true,
      },
      {
        title: 'Engineering Rework Saved',
        value: '46 hrs',
        delta: '0 rollbacks',
        predicted: '1 release cycle',
        positive: true,
      },
    ],
    chartPoints: [67, 70, 76, 85, 91, 94, 95],
    baselinePoints: [68, 68, 67, 68, 69, 68, 68],
    xLabels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'Now'],
  },
  '90d': {
    timeframe: '90d',
    label: 'Last 90 Days',
    kpis: [
      {
        title: 'Enterprise Retention Lift',
        value: '+14.3%',
        delta: 'Verified cohort',
        predicted: 'Predicted: +12.5%',
        positive: true,
      },
      {
        title: 'Validated Problems Shipped',
        value: '19',
        delta: '100% traced',
        predicted: 'Zero spec drift',
        positive: true,
      },
      {
        title: 'Avoided Low-Impact Builds',
        value: '7',
        delta: 'Filtered pre-code',
        predicted: 'Est. 310 hrs saved',
        positive: true,
      },
      {
        title: 'Closed-Loop Calibration',
        value: '94.8%',
        delta: '+4.2% quarter',
        predicted: 'Self-improving',
        positive: true,
      },
    ],
    chartPoints: [64, 69, 75, 83, 89, 93, 96],
    baselinePoints: [66, 65, 66, 65, 66, 65, 66],
    xLabels: ['M1', 'M1.5', 'M2', 'M2.5', 'M3', 'M3.5', 'Now'],
  },
};
