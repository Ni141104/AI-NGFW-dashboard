// Dashboard Types
export interface TrafficStat {
  label: string;
  value: number;
  change: number;
  status: 'success' | 'warning' | 'danger';
  icon: string;
  sparklineData: number[];
}

export interface ThreatDataPoint {
  timestamp: string;
  normal: number;
  suspicious: number;
  malicious: number;
}

export interface MITRETechnique {
  id: string;
  name: string;
  description: string;
  tactic: string;
  count: number;
  severity: number;
}

export interface RLDecision {
  id: string;
  timestamp: string;
  sourceIp: string;
  destinationIp: string;
  confidence: number;
  decision: 'allow' | 'block' | 'quarantine' | 'redirect';
  tier1Score: number;
  tier2Score: number;
  reason: string;
  protocol: string;
}

export interface ZeroDayDetection {
  id: string;
  timestamp: string;
  sourceIp: string;
  destinationIp: string;
  protocol: string;
  entropyScore: number;
  isolationForestScore: number;
  xgboostConfidence: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface HoneynetNode {
  id: string;
  ip: string;
  attackCount: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  country?: string;
}

export interface HoneynetEdge {
  source: string;
  target: string;
  weight: number;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  eventType: string;
  sourceIp: string;
  destinationIp: string;
  action: string;
  confidence: number;
  mitreTTP?: string;
  rawLog: Record<string, any>;
}

export interface SystemMetric {
  name: string;
  value: number;
  unit: string;
  status: 'normal' | 'warning' | 'critical';
  history: number[];
}

// Flow Trace Types
export interface FlowStage {
  id: string;
  name: string;
  status: 'normal' | 'suspicious' | 'malicious' | 'zero-day';
  score: number;
  decision: string;
  timestamp: string;
  metadata: Record<string, any>;
  action: 'pass' | 'escalate' | 'redirect' | 'block';
}

export interface FlowTrace {
  id: string;
  sourceIp: string;
  destinationIp: string;
  timestamp: string;
  stages: FlowStage[];
  finalAction: string;
}

// MITRE Graph Types
export interface MITRETactic {
  id: string;
  name: string;
  color: string;
}

export interface MITRETechniqueNode {
  id: string;
  name: string;
  tacticId: string;
  severity: number;
  frequency: number;
  description: string;
  detectionReason: string;
}

export interface MITREEdge {
  source: string;
  target: string;
}

// RL Decision Types
export interface RLState {
  tier1Score: number;
  tier2Confidence: number;
  mitreCount: number;
  entropy: number;
  ja3Score: number;
}

export interface RLAction {
  name: string;
  probability: number;
  color: string;
}

export interface RLReward {
  timestamp: string;
  value: number;
  detectionAccuracy: number;
  falseNegatives: number;
  honeypotGain: number;
}

// Honeypot Types
export interface HoneypotSession {
  id: string;
  attackerIp: string;
  timestamp: string;
  commands: string[];
  exploits: string[];
  filesDropped: string[];
  severity: 'low' | 'medium' | 'high' | 'critical';
  duration: number;
  behaviorsDetected: string[];
}

export interface HoneypotAttackNode {
  id: string;
  type: 'attacker' | 'entry' | 'exploit' | 'service' | 'payload';
  label: string;
  timestamp: string;
}

export interface HoneypotAttackEdge {
  source: string;
  target: string;
  action: string;
}

export interface HoneypotFeedback {
  features: string[];
  rewardUpdate: number;
  signatures: string[];
  timestamp: string;
}

// Federated Learning Types
export interface FLClient {
  id: string;
  name: string;
  location: string;
  status: 'training' | 'aggregating' | 'idle' | 'updating';
  accuracy: number;
  lastUpdate: string;
}

export interface FLRound {
  round: number;
  globalAccuracy: number;
  globalLoss: number;
  participants: number;
  timestamp: string;
}

// ========================================
// COMPETITION-GRADE TYPES (SIH 2025)
// ========================================

// Flow Table Types
export interface Flow {
  flowId: string;
  timestamp: string;
  srcIp: string;
  srcAsn?: string;
  srcGeo?: string;
  dstIp: string;
  dstHostname?: string;
  protocol: string;
  srcPort: number;
  dstPort: number;
  bytes: number;
  packets: number;
  tier1: Tier1Result;
  tier2: Tier2Result;
  rl: RLProposal;
  peo: PEODecision;
  cortex: CortexExecution;
  honeypot: HoneypotCapture;
  wazuhAlertId?: string;
  theHiveCaseId?: string;
  tags: string[];
  notes?: string;
}

export interface Tier1Result {
  score: number;
  anomalyConfidence: number;
  features: Record<string, number>;
  shapValues?: Record<string, number>;
  sparkline: number[];
}

export interface Tier2Result {
  label: string;
  confidence: number;
  mitreTechniques: string[];
  topFeatures: { name: string; value: number; contribution: number }[];
  shapExplanation?: Record<string, number>;
}

export interface RLProposal {
  action: 'allow' | 'block' | 'redirect' | 'quarantine';
  confidence: number;
  actionDistribution: { action: string; probability: number }[];
  reason: string;
  stateVector: Record<string, number>;
}

export interface PEODecision {
  decision: 'approved' | 'modified' | 'rejected';
  reason: string;
  appliedAction: string;
  timestamp: string;
  approvedBy?: string;
}

export interface CortexExecution {
  status: 'pending' | 'executing' | 'completed' | 'failed' | 'rolled_back';
  responderId?: string;
  responderName?: string;
  executionId?: string;
  startTime?: string;
  completionTime?: string;
  result?: any;
  logs?: string[];
}

export interface HoneypotCapture {
  captured: boolean;
  sessionId?: string;
  redirectTime?: string;
  interactionCount?: number;
}

// Flow Detail Timeline Types
export interface FlowTimelineStage {
  id: string;
  name: 'capture' | 'tier1' | 'tier2' | 'mitre' | 'rl' | 'peo' | 'cortex' | 'honeypot' | 'feedback' | 'fl';
  label: string;
  timestamp: string;
  status: 'completed' | 'in_progress' | 'pending' | 'error';
  data: any;
  explanation?: string;
  expandedDetails?: any;
  links?: { label: string; url: string }[];
}

export interface FlowTimeline {
  flowId: string;
  stages: FlowTimelineStage[];
  replayState: 'stopped' | 'playing' | 'paused';
  currentStage: number;
}

// MITRE Evidence Types
export interface MITREEvidence {
  flowId: string;
  tactics: MITRETacticDetail[];
  techniques: MITRETechniqueDetail[];
  evidence: EvidenceItem[];
  graphData: { nodes: MITREGraphNode[]; edges: MITREGraphEdge[] };
}

export interface MITRETacticDetail {
  id: string;
  name: string;
  description: string;
  matchedTechniques: string[];
  color: string;
}

export interface MITRETechniqueDetail {
  id: string;
  name: string;
  tacticId: string;
  description: string;
  confidence: number;
  matched: boolean;
  evidence: string[];
  mitigations: string[];
  relatedCases: string[];
  relatedWazuhAlerts: string[];
}

export interface EvidenceItem {
  feature: string;
  value: any;
  techniqueId: string;
  confidence: number;
  reason: string;
}

export interface MITREGraphNode {
  id: string;
  label: string;
  type: 'tactic' | 'technique';
  x?: number;
  y?: number;
  matched?: boolean;
  confidence?: number;
}

export interface MITREGraphEdge {
  source: string;
  target: string;
}

// Advanced Honeypot Types
export interface HoneypotSessionDetail {
  id: string;
  attackerIp: string;
  attackerAsn?: string;
  attackerGeo?: string;
  firstSeen: string;
  lastSeen: string;
  duration: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  severityScore: number;
  commandTimeline: CommandEvent[];
  networkEvents: NetworkEvent[];
  fileArtifacts: FileArtifact[];
  syscalls: Syscall[];
  attackChain: { nodes: AttackChainNode[]; edges: AttackChainEdge[] };
  sandboxAnalysis?: SandboxAnalysis;
  rlFeedback: RLFeedbackDetail;
  flContribution: FLContribution;
}

export interface CommandEvent {
  timestamp: string;
  command: string;
  exitCode?: number;
  output?: string;
  risk: 'low' | 'medium' | 'high' | 'critical';
}

export interface NetworkEvent {
  timestamp: string;
  type: 'dns' | 'http' | 'https' | 'tcp' | 'udp';
  destination: string;
  data?: any;
}

export interface FileArtifact {
  filename: string;
  path: string;
  size: number;
  hash: { md5: string; sha1: string; sha256: string };
  timestamp: string;
  downloadUrl?: string;
}

export interface Syscall {
  timestamp: string;
  pid: number;
  call: string;
  args: string[];
  result: any;
}

export interface AttackChainNode {
  id: string;
  type: 'recon' | 'exploit' | 'payload' | 'beacon' | 'exfiltration';
  label: string;
  timestamp: string;
  evidence: string;
}

export interface AttackChainEdge {
  source: string;
  target: string;
  action: string;
}

export interface SandboxAnalysis {
  staticAnalysis: {
    hashes: { md5: string; sha1: string; sha256: string };
    strings: string[];
    imports: string[];
    exports: string[];
    sections: string[];
  };
  dynamicAnalysis: {
    processTree: ProcessNode[];
    networkIocs: { ip: string; domain: string; url: string }[];
    fileIocs: string[];
    registryIocs: string[];
  };
  virusTotalResult?: {
    detectionRate: string;
    malicious: number;
    total: number;
    link: string;
  };
}

export interface ProcessNode {
  pid: number;
  name: string;
  cmdline: string;
  children: ProcessNode[];
}

export interface RLFeedbackDetail {
  labeledSamples: number;
  rewardVector: { detection: number; falseNeg: number; honeypot: number };
  totalReward: number;
  trainingDataAdded: number;
  timestamp: string;
}

export interface FLContribution {
  contributedToRound: boolean;
  roundId?: number;
  samplesContributed?: number;
  deltaPublished?: boolean;
  timestamp?: string;
}

// RL Policy Types
export interface RLPolicy {
  id: string;
  version: string;
  timestamp: string;
  description: string;
  triggeredBy?: string;
  flowId?: string;
  features: string[];
  rewardSignal: number;
  policyYaml: string;
  diff?: string;
  ttl?: number;
  rollbackRules?: string[];
  humanApprovalRequired: boolean;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  stabilityScore: number;
}

export interface PolicyChange {
  policyId: string;
  timestamp: string;
  before: string;
  after: string;
  reason: string;
  flowId?: string;
  features: string[];
  rewardSignal: number;
  shapExplanation?: Record<string, number>;
  reinforcingFlows: string[];
}

export interface PolicySimulation {
  flow: Partial<Flow>;
  currentPolicyAction: string;
  confidence: number;
  explanation: string;
}

// Wazuh Integration Types
export interface WazuhAlert {
  id: string;
  timestamp: string;
  rule: {
    id: string;
    level: number;
    description: string;
    groups: string[];
    mitre: string[];
  };
  agent: {
    id: string;
    name: string;
    ip: string;
  };
  data: Record<string, any>;
  fullLog: string;
  correlationId?: string;
  flowId?: string;
}

// TheHive Integration Types
export interface TheHiveCase {
  id: string;
  caseId: number;
  title: string;
  description: string;
  severity: 1 | 2 | 3 | 4;
  tlp: 0 | 1 | 2 | 3 | 4;
  status: 'Open' | 'InProgress' | 'Resolved' | 'Closed';
  tags: string[];
  observables: Observable[];
  artifacts: Artifact[];
  tasks: Task[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  flowIds: string[];
  wazuhAlertIds: string[];
}

export interface Observable {
  dataType: string;
  data: string;
  tlp: number;
  ioc: boolean;
  tags: string[];
}

export interface Artifact {
  dataType: string;
  data: string;
  message?: string;
}

export interface Task {
  id: string;
  title: string;
  status: 'Waiting' | 'InProgress' | 'Completed' | 'Cancel';
  assignee?: string;
}

// Cortex Responder Types
export interface CortexResponder {
  id: string;
  name: string;
  description: string;
  dataTypeList: string[];
  version: string;
}

export interface CortexJob {
  id: string;
  responderId: string;
  responderName: string;
  status: 'Waiting' | 'InProgress' | 'Success' | 'Failure';
  startDate: string;
  endDate?: string;
  report?: any;
  operations: string[];
}

// UI State Types
export interface DemoMode {
  enabled: boolean;
  safeWhitelist: string[];
  mockEnforcement: boolean;
}

export interface AnalystNote {
  id: string;
  flowId: string;
  author: string;
  timestamp: string;
  note: string;
  tags: string[];
}

// API Response Types
export interface FlowsResponse {
  data: Flow[];
  meta: {
    total: number;
    page: number;
    size: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
