import {
  TrafficStat,
  ThreatDataPoint,
  MITRETechnique,
  RLDecision,
  ZeroDayDetection,
  HoneynetNode,
  HoneynetEdge,
  LogEntry,
  SystemMetric,
} from '@/types';

// Mock data generators
const randomBetween = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1) + min);
const randomFloat = (min: number, max: number) => Math.random() * (max - min) + min;

// Generate random IP
const generateIP = () => `${randomBetween(1, 255)}.${randomBetween(0, 255)}.${randomBetween(0, 255)}.${randomBetween(0, 255)}`;

// Traffic Stats
export const getTrafficStats = (): TrafficStat[] => {
  return [
    {
      label: 'Traffic Analyzed',
      value: randomBetween(1000000, 9999999),
      change: randomFloat(-5, 15),
      status: 'success',
      icon: 'Activity',
      sparklineData: Array.from({ length: 20 }, () => randomBetween(1000, 10000)),
    },
    {
      label: 'Threats Detected',
      value: randomBetween(100, 999),
      change: randomFloat(-10, 30),
      status: 'warning',
      icon: 'Shield',
      sparklineData: Array.from({ length: 20 }, () => randomBetween(10, 100)),
    },
    {
      label: 'Zero-Day Detections',
      value: randomBetween(5, 50),
      change: randomFloat(-5, 20),
      status: 'danger',
      icon: 'Bug',
      sparklineData: Array.from({ length: 20 }, () => randomBetween(1, 20)),
    },
    {
      label: 'Blocked Connections',
      value: randomBetween(500, 5000),
      change: randomFloat(-8, 25),
      status: 'danger',
      icon: 'ShieldAlert',
      sparklineData: Array.from({ length: 20 }, () => randomBetween(50, 500)),
    },
    {
      label: 'Quarantined Devices',
      value: randomBetween(10, 100),
      change: randomFloat(-3, 15),
      status: 'warning',
      icon: 'Lock',
      sparklineData: Array.from({ length: 20 }, () => randomBetween(5, 50)),
    },
    {
      label: 'Honeynet Captures',
      value: randomBetween(20, 200),
      change: randomFloat(-2, 18),
      status: 'warning',
      icon: 'Radar',
      sparklineData: Array.from({ length: 20 }, () => randomBetween(10, 80)),
    },
  ];
};

// Threat Timeline
let threatTimelineCache: ThreatDataPoint[] = [];
const generateThreatTimeline = (): ThreatDataPoint[] => {
  const now = Date.now();
  const points: ThreatDataPoint[] = [];
  
  for (let i = 30; i >= 0; i--) {
    const timestamp = new Date(now - i * 60000).toISOString();
    points.push({
      timestamp,
      normal: randomBetween(1000, 5000),
      suspicious: randomBetween(100, 500),
      malicious: randomBetween(10, 100),
    });
  }
  
  return points;
};

export const getThreatTimeline = (): ThreatDataPoint[] => {
  if (threatTimelineCache.length === 0) {
    threatTimelineCache = generateThreatTimeline();
  }
  
  // Add new data point
  const lastPoint = threatTimelineCache[threatTimelineCache.length - 1];
  const newPoint: ThreatDataPoint = {
    timestamp: new Date().toISOString(),
    normal: Math.max(500, lastPoint.normal + randomBetween(-500, 500)),
    suspicious: Math.max(50, lastPoint.suspicious + randomBetween(-100, 100)),
    malicious: Math.max(5, lastPoint.malicious + randomBetween(-20, 20)),
  };
  
  threatTimelineCache.push(newPoint);
  if (threatTimelineCache.length > 30) {
    threatTimelineCache.shift();
  }
  
  return [...threatTimelineCache];
};

// MITRE ATT&CK Stats
const mitreTechniques = [
  { id: 'T1059', name: 'Command and Scripting Interpreter', tactic: 'Execution' },
  { id: 'T1047', name: 'Windows Management Instrumentation', tactic: 'Execution' },
  { id: 'T1055', name: 'Process Injection', tactic: 'Defense Evasion' },
  { id: 'T1078', name: 'Valid Accounts', tactic: 'Persistence' },
  { id: 'T1071', name: 'Application Layer Protocol', tactic: 'Command and Control' },
  { id: 'T1003', name: 'OS Credential Dumping', tactic: 'Credential Access' },
  { id: 'T1566', name: 'Phishing', tactic: 'Initial Access' },
  { id: 'T1082', name: 'System Information Discovery', tactic: 'Discovery' },
  { id: 'T1083', name: 'File and Directory Discovery', tactic: 'Discovery' },
  { id: 'T1027', name: 'Obfuscated Files or Information', tactic: 'Defense Evasion' },
  { id: 'T1021', name: 'Remote Services', tactic: 'Lateral Movement' },
  { id: 'T1053', name: 'Scheduled Task/Job', tactic: 'Persistence' },
  { id: 'T1486', name: 'Data Encrypted for Impact', tactic: 'Impact' },
  { id: 'T1048', name: 'Exfiltration Over Alternative Protocol', tactic: 'Exfiltration' },
];

export const getMITREStats = (): MITRETechnique[] => {
  return mitreTechniques.map((tech) => ({
    ...tech,
    description: `${tech.name} - Detection in progress`,
    count: randomBetween(1, 50),
    severity: randomFloat(0, 1),
  }));
};

// RL Decisions
const decisions: Array<'allow' | 'block' | 'quarantine' | 'redirect'> = ['allow', 'block', 'quarantine', 'redirect'];
const reasons = [
  'Unknown signature detected',
  'Behavioral anomaly',
  'Known malicious pattern',
  'Suspicious port scanning',
  'Encrypted command channel',
  'Data exfiltration attempt',
  'Normal traffic pattern',
  'Trusted source',
];

export const getRLDecisions = (count: number = 20): RLDecision[] => {
  const now = Date.now();
  return Array.from({ length: count }, (_, i) => {
    const decision = decisions[randomBetween(0, decisions.length - 1)];
    return {
      id: `rl-${now}-${i}`,
      timestamp: new Date(now - (count - i) * 30000).toISOString(),
      sourceIp: generateIP(),
      destinationIp: generateIP(),
      confidence: randomFloat(0.5, 1),
      decision,
      tier1Score: randomFloat(0, 1),
      tier2Score: randomFloat(0, 1),
      reason: reasons[randomBetween(0, reasons.length - 1)],
      protocol: ['TCP', 'UDP', 'ICMP', 'HTTP', 'HTTPS'][randomBetween(0, 4)],
    };
  });
};

// Zero-Day Detections
export const getZeroDayDetections = (count: number = 15): ZeroDayDetection[] => {
  const severities: Array<'low' | 'medium' | 'high' | 'critical'> = ['low', 'medium', 'high', 'critical'];
  const now = Date.now();
  
  return Array.from({ length: count }, (_, i) => ({
    id: `zd-${now}-${i}`,
    timestamp: new Date(now - (count - i) * 60000).toISOString(),
    sourceIp: generateIP(),
    destinationIp: generateIP(),
    protocol: ['TCP', 'UDP', 'HTTP', 'HTTPS', 'SSH'][randomBetween(0, 4)],
    entropyScore: randomFloat(0.5, 1),
    isolationForestScore: randomFloat(-0.5, 0.5),
    xgboostConfidence: randomFloat(0.7, 0.99),
    severity: severities[randomBetween(0, severities.length - 1)],
  }));
};

// Honeynet Map
export const getHoneynetMap = (): { nodes: HoneynetNode[]; edges: HoneynetEdge[] } => {
  const severities: Array<'low' | 'medium' | 'high' | 'critical'> = ['low', 'medium', 'high', 'critical'];
  const nodeCount = randomBetween(15, 30);
  
  const nodes: HoneynetNode[] = Array.from({ length: nodeCount }, (_, i) => ({
    id: `node-${i}`,
    ip: generateIP(),
    attackCount: randomBetween(1, 100),
    severity: severities[randomBetween(0, severities.length - 1)],
    country: ['US', 'CN', 'RU', 'KP', 'IR', 'DE', 'UK', 'BR'][randomBetween(0, 7)],
  }));
  
  const edges: HoneynetEdge[] = [];
  const edgeCount = randomBetween(nodeCount, nodeCount * 2);
  
  for (let i = 0; i < edgeCount; i++) {
    const source = nodes[randomBetween(0, nodes.length - 1)].id;
    const target = nodes[randomBetween(0, nodes.length - 1)].id;
    if (source !== target) {
      edges.push({
        source,
        target,
        weight: randomBetween(1, 10),
      });
    }
  }
  
  return { nodes, edges };
};

// Log Explorer
const eventTypes = [
  'CONNECTION_ATTEMPT',
  'MALWARE_DETECTED',
  'SUSPICIOUS_ACTIVITY',
  'BLOCKED_CONNECTION',
  'ZERO_DAY_DETECTED',
  'HONEYNET_TRIGGER',
  'QUARANTINE_ACTION',
  'POLICY_VIOLATION',
];

export const getLogs = (count: number = 100): LogEntry[] => {
  const now = Date.now();
  
  return Array.from({ length: count }, (_, i) => {
    const eventType = eventTypes[randomBetween(0, eventTypes.length - 1)];
    return {
      id: `log-${now}-${i}`,
      timestamp: new Date(now - (count - i) * 10000).toISOString(),
      eventType,
      sourceIp: generateIP(),
      destinationIp: generateIP(),
      action: ['ALLOW', 'BLOCK', 'QUARANTINE', 'REDIRECT'][randomBetween(0, 3)],
      confidence: randomFloat(0.5, 1),
      mitreTTP: Math.random() > 0.5 ? mitreTechniques[randomBetween(0, mitreTechniques.length - 1)].id : undefined,
      rawLog: {
        protocol: ['TCP', 'UDP', 'HTTP', 'HTTPS'][randomBetween(0, 3)],
        port: randomBetween(1, 65535),
        bytes: randomBetween(100, 100000),
        packets: randomBetween(1, 1000),
        flags: ['SYN', 'ACK', 'FIN', 'RST'][randomBetween(0, 3)],
      },
    };
  });
};

// System Health
export const getSystemHealth = (): SystemMetric[] => {
  return [
    {
      name: 'CPU Load',
      value: randomFloat(20, 85),
      unit: '%',
      status: randomFloat(0, 100) > 80 ? 'warning' : 'normal',
      history: Array.from({ length: 20 }, () => randomFloat(20, 85)),
    },
    {
      name: 'Memory Usage',
      value: randomFloat(40, 90),
      unit: '%',
      status: randomFloat(0, 100) > 85 ? 'warning' : 'normal',
      history: Array.from({ length: 20 }, () => randomFloat(40, 90)),
    },
    {
      name: 'Packet Processing',
      value: randomFloat(0.1, 5),
      unit: 'ms',
      status: 'normal',
      history: Array.from({ length: 20 }, () => randomFloat(0.1, 5)),
    },
    {
      name: 'RL Inference Time',
      value: randomFloat(1, 10),
      unit: 'ms',
      status: 'normal',
      history: Array.from({ length: 20 }, () => randomFloat(1, 10)),
    },
    {
      name: 'Tier 1 Model Load',
      value: randomFloat(30, 70),
      unit: '%',
      status: 'normal',
      history: Array.from({ length: 20 }, () => randomFloat(30, 70)),
    },
    {
      name: 'Tier 2 Model Load',
      value: randomFloat(40, 80),
      unit: '%',
      status: 'normal',
      history: Array.from({ length: 20 }, () => randomFloat(40, 80)),
    },
    {
      name: 'Packet Queue',
      value: randomBetween(100, 10000),
      unit: 'packets',
      status: randomBetween(0, 100) > 8000 ? 'warning' : 'normal',
      history: Array.from({ length: 20 }, () => randomBetween(100, 10000)),
    },
  ];
};

// Flow Trace
export const getFlowTraces = (count: number = 5): any[] => {
  const statuses: Array<'normal' | 'suspicious' | 'malicious' | 'zero-day'> = ['normal', 'suspicious', 'malicious', 'zero-day'];
  const actions: Array<'pass' | 'escalate' | 'redirect' | 'block'> = ['pass', 'escalate', 'redirect', 'block'];
  const now = Date.now();
  
  return Array.from({ length: count }, (_, i) => {
    const status = statuses[randomBetween(0, statuses.length - 1)];
    const isZeroDay = status === 'zero-day';
    
    return {
      id: `flow-${now}-${i}`,
      sourceIp: generateIP(),
      destinationIp: generateIP(),
      timestamp: new Date(now - (count - i) * 5000).toISOString(),
      stages: [
        {
          id: 'dpdk',
          name: 'DPDK Ingestion',
          status: 'normal',
          score: 1.0,
          decision: 'Forward to Tier-1',
          timestamp: new Date(now - (count - i) * 5000).toISOString(),
          metadata: { packetsReceived: randomBetween(1, 100), throughput: `${randomFloat(1, 10).toFixed(2)} Gbps` },
          action: 'pass',
        },
        {
          id: 'tier1',
          name: 'Tier-1 (Isolation Forest)',
          status: status === 'normal' ? 'normal' : 'suspicious',
          score: randomFloat(0.3, 0.95),
          decision: status === 'normal' ? 'Normal - Pass' : 'Anomaly - Escalate',
          timestamp: new Date(now - (count - i) * 5000 + 100).toISOString(),
          metadata: { anomalyScore: randomFloat(-0.5, 0.5), threshold: -0.1 },
          action: status === 'normal' ? 'pass' : 'escalate',
        },
        {
          id: 'tier2',
          name: 'Tier-2 (XGBoost + MITRE)',
          status,
          score: randomFloat(0.6, 0.99),
          decision: isZeroDay ? 'Unknown - Zero-Day' : status === 'malicious' ? 'Malicious - Block' : 'Suspicious - Monitor',
          timestamp: new Date(now - (count - i) * 5000 + 200).toISOString(),
          metadata: { mitreMatch: isZeroDay ? 'None' : mitreTechniques[randomBetween(0, mitreTechniques.length - 1)].id, confidence: randomFloat(0.7, 0.99) },
          action: status === 'normal' ? 'pass' : 'escalate',
        },
        {
          id: 'rl',
          name: 'RL Engine',
          status,
          score: randomFloat(0.7, 1.0),
          decision: isZeroDay ? 'Redirect to Honeypot' : status === 'malicious' ? 'Block' : 'Allow with Monitor',
          timestamp: new Date(now - (count - i) * 5000 + 300).toISOString(),
          metadata: { action: isZeroDay ? 'redirect' : status === 'malicious' ? 'block' : 'allow', reward: randomFloat(0.5, 1.0) },
          action: isZeroDay ? 'redirect' : status === 'malicious' ? 'block' : 'pass',
        },
        {
          id: 'peo',
          name: 'PEO',
          status,
          score: 1.0,
          decision: isZeroDay ? 'Forwarding to Honeypot' : status === 'malicious' ? 'Enforcing Block' : 'Policy Applied',
          timestamp: new Date(now - (count - i) * 5000 + 400).toISOString(),
          metadata: { policyId: `POL-${randomBetween(1000, 9999)}`, enforced: true },
          action: isZeroDay ? 'redirect' : status === 'malicious' ? 'block' : 'pass',
        },
        ...(isZeroDay ? [{
          id: 'honeypot',
          name: 'Honeypot',
          status: 'zero-day' as const,
          score: 0.0,
          decision: 'Capturing Attack',
          timestamp: new Date(now - (count - i) * 5000 + 500).toISOString(),
          metadata: { sessionId: `HP-${randomBetween(10000, 99999)}`, capturing: true },
          action: 'redirect' as const,
        }] : []),
      ],
      finalAction: isZeroDay ? 'Captured in Honeypot' : status === 'malicious' ? 'Blocked' : 'Allowed',
    };
  });
};

// MITRE Graph Data
export const getMITREGraphData = (): any => {
  const tactics = [
    { id: 'TA0001', name: 'Initial Access', color: '#ef4444' },
    { id: 'TA0002', name: 'Execution', color: '#f97316' },
    { id: 'TA0003', name: 'Persistence', color: '#eab308' },
    { id: 'TA0004', name: 'Privilege Escalation', color: '#84cc16' },
    { id: 'TA0005', name: 'Defense Evasion', color: '#22c55e' },
    { id: 'TA0006', name: 'Credential Access', color: '#10b981' },
    { id: 'TA0007', name: 'Discovery', color: '#14b8a6' },
    { id: 'TA0008', name: 'Lateral Movement', color: '#06b6d4' },
    { id: 'TA0009', name: 'Collection', color: '#0ea5e9' },
    { id: 'TA0011', name: 'Command and Control', color: '#3b82f6' },
    { id: 'TA0010', name: 'Exfiltration', color: '#6366f1' },
    { id: 'TA0040', name: 'Impact', color: '#8b5cf6' },
  ];

  const techniques = mitreTechniques.map((tech) => ({
    id: tech.id,
    name: tech.name,
    tacticId: tactics.find(t => t.name === tech.tactic)?.id || 'TA0001',
    severity: randomFloat(0, 1),
    frequency: randomBetween(1, 50),
    description: `${tech.name} - Advanced threat technique`,
    detectionReason: ['Behavioral anomaly', 'Signature match', 'ML detection', 'Honeypot capture'][randomBetween(0, 3)],
  }));

  const edges = techniques.map(tech => ({
    source: tech.tacticId,
    target: tech.id,
  }));

  return { tactics, techniques, edges };
};

// RL Decision Data
export const getRLStateData = (): any => {
  return {
    tier1Score: randomFloat(0, 1),
    tier2Confidence: randomFloat(0, 1),
    mitreCount: randomBetween(0, 10),
    entropy: randomFloat(0, 1),
    ja3Score: randomFloat(0, 1),
  };
};

export const getRLActions = (): any[] => {
  const total = 100;
  const allow = randomBetween(50, 70);
  const block = randomBetween(10, 20);
  const redirect = randomBetween(5, 10);
  const quarantine = total - allow - block - redirect;

  return [
    { name: 'Allow', probability: allow / 100, color: '#00ff88' },
    { name: 'Block', probability: block / 100, color: '#ff0080' },
    { name: 'Redirect to Honeypot', probability: redirect / 100, color: '#b026ff' },
    { name: 'Quarantine', probability: quarantine / 100, color: '#eab308' },
  ];
};

export const getRLRewards = (count: number = 20): any[] => {
  const now = Date.now();
  return Array.from({ length: count }, (_, i) => ({
    timestamp: new Date(now - (count - i) * 10000).toISOString(),
    value: randomFloat(0.5, 1.0),
    detectionAccuracy: randomFloat(0.85, 0.98),
    falseNegatives: randomBetween(0, 5),
    honeypotGain: randomFloat(0, 0.3),
  }));
};

// Honeypot Data
export const getHoneypotSessions = (count: number = 10): any[] => {
  const now = Date.now();
  const severities: Array<'low' | 'medium' | 'high' | 'critical'> = ['low', 'medium', 'high', 'critical'];
  
  return Array.from({ length: count }, (_, i) => ({
    id: `HP-${now}-${i}`,
    attackerIp: generateIP(),
    timestamp: new Date(now - (count - i) * 60000).toISOString(),
    commands: Array.from({ length: randomBetween(3, 10) }, () => 
      ['ls -la', 'cat /etc/passwd', 'wget malware.sh', 'chmod +x exploit', 'nc -e /bin/bash', './rootkit'][randomBetween(0, 5)]
    ),
    exploits: Array.from({ length: randomBetween(1, 3) }, () => 
      ['CVE-2024-1234', 'SQL Injection', 'Buffer Overflow', 'RCE Attempt', 'Privilege Escalation'][randomBetween(0, 4)]
    ),
    filesDropped: Array.from({ length: randomBetween(0, 5) }, () => 
      ['malware.exe', 'backdoor.sh', 'rootkit.ko', 'payload.bin'][randomBetween(0, 3)]
    ),
    severity: severities[randomBetween(0, severities.length - 1)],
    duration: randomBetween(60, 3600),
    behaviorsDetected: Array.from({ length: randomBetween(2, 5) }, () => 
      ['Port scanning', 'Brute force', 'File enumeration', 'Privilege escalation', 'Data exfiltration'][randomBetween(0, 4)]
    ),
  }));
};

export const getHoneypotAttackChain = (): any => {
  const nodeId = (type: string, idx: number) => `${type}-${idx}`;
  
  const nodes = [
    { id: nodeId('attacker', 1), type: 'attacker', label: generateIP(), timestamp: new Date().toISOString() },
    { id: nodeId('entry', 1), type: 'entry', label: 'SSH Brute Force', timestamp: new Date().toISOString() },
    { id: nodeId('exploit', 1), type: 'exploit', label: 'CVE-2024-1234', timestamp: new Date().toISOString() },
    { id: nodeId('service', 1), type: 'service', label: 'Apache Server', timestamp: new Date().toISOString() },
    { id: nodeId('payload', 1), type: 'payload', label: 'Reverse Shell', timestamp: new Date().toISOString() },
  ];

  const edges = [
    { source: nodeId('attacker', 1), target: nodeId('entry', 1), action: 'initiated' },
    { source: nodeId('entry', 1), target: nodeId('exploit', 1), action: 'exploited' },
    { source: nodeId('exploit', 1), target: nodeId('service', 1), action: 'targeted' },
    { source: nodeId('service', 1), target: nodeId('payload', 1), action: 'delivered' },
  ];

  return { nodes, edges };
};

export const getHoneypotFeedback = (): any => {
  return {
    features: ['Suspicious port sequence', 'Unknown binary signature', 'Encrypted C2 channel', 'Polymorphic code detected'],
    rewardUpdate: randomFloat(0.1, 0.5),
    signatures: [`SIG-${randomBetween(10000, 99999)}`, `SIG-${randomBetween(10000, 99999)}`],
    timestamp: new Date().toISOString(),
  };
};

// Federated Learning Data
export const getFLClients = (): any[] => {
  const statuses: Array<'training' | 'aggregating' | 'idle' | 'updating'> = ['training', 'aggregating', 'idle', 'updating'];
  const locations = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad'];
  
  return Array.from({ length: 8 }, (_, i) => ({
    id: `client-${i + 1}`,
    name: `NGFW-${locations[i]}`,
    location: locations[i],
    status: statuses[randomBetween(0, statuses.length - 1)],
    accuracy: randomFloat(0.85, 0.98),
    lastUpdate: new Date(Date.now() - randomBetween(1000, 300000)).toISOString(),
  }));
};

export const getFLRounds = (count: number = 15): any[] => {
  return Array.from({ length: count }, (_, i) => ({
    round: i + 1,
    globalAccuracy: Math.min(0.7 + (i * 0.015) + randomFloat(-0.02, 0.02), 0.98),
    globalLoss: Math.max(0.5 - (i * 0.02) + randomFloat(-0.05, 0.05), 0.05),
    participants: randomBetween(6, 8),
    timestamp: new Date(Date.now() - (count - i) * 120000).toISOString(),
  }));
};
