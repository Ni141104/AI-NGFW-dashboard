'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getHoneypotSession } from '@/lib/api-advanced';
import type { HoneypotSessionDetail } from '@/types';
import {
  ArrowLeft,
  Shield,
  Clock,
  MapPin,
  Terminal,
  FileText,
  Network,
  Bug,
  TrendingUp,
  Download,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Flag,
} from 'lucide-react';
import * as d3 from 'd3';

export default function HoneypotDetailPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const [sessionId, setSessionId] = useState<string>('');
  const [session, setSession] = useState<HoneypotSessionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    params.then(({ sessionId: id }) => {
      setSessionId(id);
      const sessionData = getHoneypotSession(id);
      setSession(sessionData);
      setLoading(false);
    });
  }, [params]);

  useEffect(() => {
    if (session && svgRef.current) {
      renderAttackChain();
    }
  }, [session]);

  const renderAttackChain = () => {
    if (!session || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = 800;
    const height = 400;
    const margin = { top: 20, right: 20, bottom: 20, left: 20 };

    const g = svg
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const nodes = session.attackChain.nodes.map((n) => ({ ...n }));
    const links = session.attackChain.edges.map((e) => ({
      source: nodes.find((n) => n.id === e.source)!,
      target: nodes.find((n) => n.id === e.target)!,
      action: e.action,
    }));

    const simulation = d3
      .forceSimulation(nodes as any)
      .force(
        'link',
        d3
          .forceLink(links as any)
          .id((d: any) => d.id)
          .distance(150)
      )
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2 - margin.left, height / 2 - margin.top))
      .force('collision', d3.forceCollide().radius(40));

    const link = g
      .append('g')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', '#64748b')
      .attr('stroke-width', 2)
      .attr('marker-end', 'url(#arrowhead)');

    const linkLabels = g
      .append('g')
      .selectAll('text')
      .data(links)
      .enter()
      .append('text')
      .attr('class', 'link-label')
      .attr('font-size', '10px')
      .attr('fill', '#94a3b8')
      .text((d: any) => d.action);

    const node = g
      .append('g')
      .selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
      .call(
        d3.drag<any, any>()
          .on('start', dragstarted)
          .on('drag', dragged)
          .on('end', dragended)
      );

    const getNodeColor = (type: string) => {
      const colors: Record<string, string> = {
        recon: '#3b82f6',
        exploit: '#f59e0b',
        payload: '#ef4444',
        beacon: '#8b5cf6',
        exfiltration: '#ec4899',
      };
      return colors[type] || '#64748b';
    };

    node
      .append('circle')
      .attr('r', 30)
      .attr('fill', (d: any) => getNodeColor(d.type))
      .attr('stroke', '#1e293b')
      .attr('stroke-width', 3);

    node
      .append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', 5)
      .attr('font-size', '12px')
      .attr('font-weight', 'bold')
      .attr('fill', '#fff')
      .text((d: any) => d.type.toUpperCase());

    svg
      .append('defs')
      .append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '-0 -5 10 10')
      .attr('refX', 40)
      .attr('refY', 0)
      .attr('orient', 'auto')
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .append('svg:path')
      .attr('d', 'M 0,-5 L 10,0 L 0,5')
      .attr('fill', '#64748b');

    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      linkLabels
        .attr('x', (d: any) => (d.source.x + d.target.x) / 2)
        .attr('y', (d: any) => (d.source.y + d.target.y) / 2);

      node.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }
  };

  const getSeverityColor = (severity: string) => {
    const colors = {
      low: 'text-cyber-green bg-cyber-green/20 border-cyber-green/50',
      medium: 'text-amber-400 bg-amber-400/20 border-amber-400/50',
      high: 'text-red-400 bg-red-400/20 border-red-400/50',
      critical: 'text-cyber-pink bg-cyber-pink/20 border-cyber-pink/50',
    };
    return colors[severity as keyof typeof colors] || colors.low;
  };

  const getRiskIcon = (risk: string) => {
    if (risk === 'critical') return <XCircle className="w-4 h-4 text-red-400" />;
    if (risk === 'high') return <AlertTriangle className="w-4 h-4 text-red-400" />;
    if (risk === 'medium') return <AlertTriangle className="w-4 h-4 text-amber-400" />;
    return <CheckCircle className="w-4 h-4 text-cyber-green" />;
  };

  if (loading || !session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 border-2 border-cyber-blue border-t-transparent rounded-full animate-spin" />
          <span className="text-muted-foreground">Loading honeypot session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/flows"
            className="p-2 hover:bg-cyber-blue/20 rounded border border-cyber-blue/50 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-cyber-green mb-2">Honeypot Session Analysis</h1>
            <p className="text-muted-foreground">Session ID: {session.id}</p>
          </div>
        </div>

        {/* Session Summary */}
        <Card className="glass-panel cyber-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-cyber-purple">
              <Shield className="w-5 h-5" />
              Session Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-5 gap-6">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Attacker IP</div>
                <div className="font-mono text-lg font-bold text-cyber-blue">{session.attackerIp}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  {session.attackerGeo} • {session.attackerAsn?.split(' ')[1]}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Duration</div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cyber-green" />
                  <span className="text-lg font-bold">{session.duration}s</span>
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Severity</div>
                <div
                  className={`inline-block px-3 py-1 rounded text-xs font-semibold uppercase border ${getSeverityColor(
                    session.severity
                  )}`}
                >
                  {session.severity}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Score: {(session.severityScore * 100).toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">First Seen</div>
                <div className="text-sm">{new Date(session.firstSeen).toLocaleString()}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Last Seen</div>
                <div className="text-sm">{new Date(session.lastSeen).toLocaleString()}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-6">
          {/* Command Timeline */}
          <Card className="glass-panel cyber-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-cyber-blue">
                <Terminal className="w-5 h-5" />
                Command Timeline ({session.commandTimeline.length} commands)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-96 overflow-y-auto custom-scrollbar">
                {session.commandTimeline.map((cmd, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="p-3 bg-black/40 rounded border border-cyber-blue/20"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getRiskIcon(cmd.risk)}
                        <span className="text-xs text-muted-foreground">
                          {new Date(cmd.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      {cmd.exitCode !== undefined && (
                        <span
                          className={`text-xs px-2 py-0.5 rounded ${
                            cmd.exitCode === 0 ? 'bg-cyber-green/20 text-cyber-green' : 'bg-red-500/20 text-red-400'
                          }`}
                        >
                          exit: {cmd.exitCode}
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-sm text-cyber-green">{cmd.command}</div>
                    {cmd.output && <div className="mt-2 text-xs text-muted-foreground font-mono">{cmd.output}</div>}
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Network Events */}
          <Card className="glass-panel cyber-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-cyber-green">
                <Network className="w-5 h-5" />
                Network Events ({session.networkEvents.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-96 overflow-y-auto custom-scrollbar">
                {session.networkEvents.map((event, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="p-3 bg-black/40 rounded border border-cyber-green/20"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`text-xs px-2 py-1 rounded font-semibold uppercase ${
                          event.type === 'dns'
                            ? 'bg-blue-500/20 text-blue-400'
                            : event.type === 'http'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-purple-500/20 text-purple-400'
                        }`}
                      >
                        {event.type}
                      </span>
                      <span className="text-xs text-muted-foreground">{new Date(event.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <div className="font-mono text-sm">{event.destination}</div>
                    {event.data && (
                      <div className="mt-2 text-xs text-muted-foreground">
                        {JSON.stringify(event.data, null, 2).slice(0, 100)}...
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Attack Chain Graph */}
        <Card className="glass-panel cyber-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-cyber-pink">
              <Bug className="w-5 h-5" />
              Attack Chain Visualization
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-black/40 rounded-lg p-4 flex justify-center">
              <svg ref={svgRef}></svg>
            </div>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {['recon', 'exploit', 'payload', 'beacon', 'exfiltration'].map((type) => (
                <div key={type} className="flex items-center gap-2 text-xs">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{
                      backgroundColor:
                        type === 'recon'
                          ? '#3b82f6'
                          : type === 'exploit'
                          ? '#f59e0b'
                          : type === 'payload'
                          ? '#ef4444'
                          : type === 'beacon'
                          ? '#8b5cf6'
                          : '#ec4899',
                    }}
                  />
                  <span className="capitalize">{type}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-6">
          {/* File Artifacts */}
          <Card className="glass-panel cyber-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-400">
                <FileText className="w-5 h-5" />
                File Artifacts ({session.fileArtifacts.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {session.fileArtifacts.map((file, idx) => (
                  <div key={idx} className="p-3 bg-black/40 rounded border border-amber-400/20">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-mono text-sm font-semibold">{file.filename}</div>
                      <button className="p-1 hover:bg-cyber-blue/20 rounded transition-colors">
                        <Download className="w-4 h-4 text-cyber-blue" />
                      </button>
                    </div>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <div>Path: {file.path}</div>
                      <div>Size: {(file.size / 1024).toFixed(2)} KB</div>
                      <div>SHA256: {file.hash.sha256.slice(0, 16)}...</div>
                      <div>{new Date(file.timestamp).toLocaleString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Sandbox Analysis */}
          {session.sandboxAnalysis && (
            <Card className="glass-panel cyber-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-cyber-purple">
                  <Bug className="w-5 h-5" />
                  Sandbox Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* VirusTotal */}
                  {session.sandboxAnalysis.virusTotalResult && (
                    <div className="p-3 bg-red-500/10 border border-red-500/30 rounded">
                      <div className="text-sm font-semibold mb-2">VirusTotal Results</div>
                      <div className="text-2xl font-bold text-red-400 mb-1">
                        {session.sandboxAnalysis.virusTotalResult.detectionRate}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {session.sandboxAnalysis.virusTotalResult.malicious} of{' '}
                        {session.sandboxAnalysis.virusTotalResult.total} vendors flagged as malicious
                      </div>
                    </div>
                  )}

                  {/* Static Analysis */}
                  <div>
                    <div className="text-sm font-semibold mb-2">Static Analysis</div>
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-muted-foreground">Strings found:</span>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {session.sandboxAnalysis.staticAnalysis.strings.slice(0, 3).map((str, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-black/40 rounded font-mono">
                              {str}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Imports:</span>
                        <div className="mt-1">
                          {session.sandboxAnalysis.staticAnalysis.imports.slice(0, 3).join(', ')}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Network IOCs */}
                  <div>
                    <div className="text-sm font-semibold mb-2">Network IOCs</div>
                    <div className="space-y-1 text-xs">
                      {session.sandboxAnalysis.dynamicAnalysis.networkIocs.map((ioc, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <Network className="w-3 h-3 text-red-400" />
                          <span className="font-mono">{ioc.domain || ioc.ip}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* RL & FL Feedback */}
        <Card className="glass-panel cyber-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-cyber-green">
              <TrendingUp className="w-5 h-5" />
              RL & FL Feedback Loop
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-6">
              {/* RL Feedback */}
              <div className="p-4 bg-gradient-to-br from-purple-500/10 to-transparent border border-purple-500/30 rounded-lg">
                <div className="text-sm font-semibold mb-3 text-purple-400">RL Engine Feedback</div>
                <div className="space-y-3">
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">Reward Calculation</div>
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span>Detection:</span>
                        <span className="font-bold text-cyber-green">
                          +{session.rlFeedback.rewardVector.detection.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>False Neg:</span>
                        <span className="font-bold">{session.rlFeedback.rewardVector.falseNeg.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Honeypot:</span>
                        <span className="font-bold text-cyber-purple">
                          +{session.rlFeedback.rewardVector.honeypot.toFixed(2)}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-purple-500/30 flex justify-between">
                        <span className="font-semibold">Total Reward:</span>
                        <span className="font-bold text-cyber-green">+{session.rlFeedback.totalReward.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">Training Data</div>
                    <div className="text-2xl font-bold">{session.rlFeedback.labeledSamples}</div>
                    <div className="text-xs">samples labeled</div>
                  </div>
                </div>
              </div>

              {/* FL Contribution */}
              <div className="p-4 bg-gradient-to-br from-cyan-500/10 to-transparent border border-cyan-500/30 rounded-lg">
                <div className="text-sm font-semibold mb-3 text-cyan-400">Federated Learning</div>
                {session.flContribution.contributedToRound ? (
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Round ID</div>
                      <div className="text-2xl font-bold text-cyber-blue">{session.flContribution.roundId}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Samples Contributed</div>
                      <div className="text-xl font-bold">{session.flContribution.samplesContributed}</div>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <CheckCircle className="w-4 h-4 text-cyber-green" />
                      <span>Delta published</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground">Not yet contributed to FL round</div>
                )}
              </div>

              {/* Visual Flow */}
              <div className="flex items-center justify-center">
                <div className="relative w-full">
                  <div className="flex flex-col items-center gap-4">
                    <div className="px-4 py-2 bg-cyber-purple/20 border border-cyber-purple/50 rounded font-semibold text-sm">
                      🍯 Honeypot
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="h-8 w-0.5 bg-gradient-to-b from-cyber-purple to-cyber-blue" />
                      <div className="text-xs text-cyber-blue">+{session.rlFeedback.totalReward.toFixed(2)} reward</div>
                    </div>
                    <div className="px-4 py-2 bg-cyber-blue/20 border border-cyber-blue/50 rounded font-semibold text-sm">
                      🤖 RL Engine
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="h-8 w-0.5 bg-gradient-to-b from-cyber-blue to-cyber-green" />
                      <div className="text-xs text-cyber-green">{session.flContribution.samplesContributed} samples</div>
                    </div>
                    <div className="px-4 py-2 bg-cyber-green/20 border border-cyber-green/50 rounded font-semibold text-sm">
                      🌐 FL Network
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Honeypot → RL Feedback Loop (Expandable Card) */}
        <Card className="glass-panel border border-purple-500/50 bg-purple-500/5">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-purple-400">
              <ArrowLeft className="w-5 h-5 rotate-180" />
              Honeypot → RL Feedback Loop
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-6">
              {/* Features Extracted */}
              <div>
                <div className="text-xs text-muted-foreground mb-3">Features Extracted</div>
                <div className="space-y-2">
                  <div className="flex items-start gap-2 text-sm">
                    <span className="text-purple-400">•</span>
                    <span className="text-purple-400">Suspicious port sequence</span>
                  </div>
                  <div className="flex items-start gap-2 text-sm">
                    <span className="text-purple-400">•</span>
                    <span className="text-purple-400">Unknown binary signature</span>
                  </div>
                  <div className="flex items-start gap-2 text-sm">
                    <span className="text-purple-400">•</span>
                    <span className="text-purple-400">Encrypted C2 channel</span>
                  </div>
                  <div className="flex items-start gap-2 text-sm">
                    <span className="text-purple-400">•</span>
                    <span className="text-purple-400">Polymorphic code detected</span>
                  </div>
                </div>
              </div>

              {/* Reward Update */}
              <div className="text-center">
                <div className="text-xs text-muted-foreground mb-2">Reward Update</div>
                <div className="text-5xl font-bold text-cyber-pink mb-2">
                  +{(session.rlFeedback.totalReward * 0.4).toFixed(3)}
                </div>
                <div className="text-xs text-muted-foreground">Intelligence gain from honeypot capture</div>
              </div>

              {/* Threat Signatures Stored */}
              <div>
                <div className="text-xs text-muted-foreground mb-3">Threat Signatures Stored</div>
                <div className="space-y-2">
                  <div className="px-3 py-2 bg-cyber-green/10 border border-cyber-green/30 rounded font-mono text-sm text-cyber-green">
                    SIG-{Math.floor(Math.random() * 100000)}
                  </div>
                  <div className="px-3 py-2 bg-cyber-green/10 border border-cyber-green/30 rounded font-mono text-sm text-cyber-green">
                    SIG-{Math.floor(Math.random() * 100000)}
                  </div>
                  <div className="text-xs text-muted-foreground mt-3">
                    Updated at {new Date(session.lastSeen).toLocaleString('en-US', { 
                      month: 'short', 
                      day: 'numeric', 
                      hour: '2-digit', 
                      minute: '2-digit',
                      hour12: true 
                    })}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-3">
          <Link
            href="/dashboard/flows"
            className="px-4 py-2 bg-cyber-purple/20 text-cyber-purple rounded border border-cyber-purple/50 hover:bg-cyber-purple/30 transition-colors"
          >
            Back to Flows
          </Link>
          <button
            className="px-4 py-2 bg-cyber-blue/20 text-cyber-blue rounded border border-cyber-blue/50 hover:bg-cyber-blue/30 transition-colors flex items-center gap-2"
            onClick={() => alert('Create TheHive case with honeypot evidence')}
          >
            <Flag className="w-4 h-4" />
            Create TheHive Case
          </button>
          <button
            className="px-4 py-2 bg-cyber-green/20 text-cyber-green rounded border border-cyber-green/50 hover:bg-cyber-green/30 transition-colors"
            onClick={() => alert('Push IOCs to Wazuh/TAXII')}
          >
            Push IOCs to SIEM
          </button>
        </div>
      </div>
    </div>
  );
}
