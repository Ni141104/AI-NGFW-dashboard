'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getMITREEvidence, getFlowById, getWazuhAlerts, getTheHiveCases } from '@/lib/api-advanced';
import type { MITREEvidence, Flow, WazuhAlert, TheHiveCase } from '@/types';
import {
  ArrowLeft,
  Shield,
  Target,
  FileText,
  AlertTriangle,
  ExternalLink,
  Flag,
  Eye,
  Activity,
} from 'lucide-react';
import * as d3 from 'd3';

interface ForceNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  type: 'tactic' | 'technique';
  severity?: string;
  description?: string;
}

interface ForceLink extends d3.SimulationLinkDatum<ForceNode> {
  source: string | ForceNode;
  target: string | ForceNode;
}

export default function MitreDetailPage({ params }: { params: Promise<{ flowId: string }> }) {
  const [flowId, setFlowId] = useState<string>('');
  const [mitreData, setMitreData] = useState<MITREEvidence | null>(null);
  const [flow, setFlow] = useState<Flow | null>(null);
  const [selectedTechnique, setSelectedTechnique] = useState<string | null>(null);
  const [wazuhAlerts, setWazuhAlerts] = useState<WazuhAlert[]>([]);
  const [theHiveCases, setTheHiveCases] = useState<TheHiveCase[]>([]);
  const [overallSeverity, setOverallSeverity] = useState<string>('low');
  const [loading, setLoading] = useState(true);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    params.then(({ flowId: id }) => {
      setFlowId(id);
      const evidence = getMITREEvidence(id);
      const flowData = getFlowById(id);
      const alertsResponse = getWazuhAlerts(new Date(Date.now() - 86400000).toISOString());
      const alerts = alertsResponse ? alertsResponse.filter(
        (a) => a.agent.ip === flowData?.srcIp || a.data?.dstip === flowData?.dstIp
      ) : [];
      const casesResponse = getTheHiveCases();
      const cases = casesResponse ? casesResponse.filter((c) =>
        c.observables.some((o) => o.data === flowData?.srcIp || o.data === flowData?.dstIp)
      ) : [];
      // Calculate overall severity from techniques
      const maxConfidence = Math.max(...(evidence?.techniques || []).map(t => t.confidence || 0), 0);
      const calculatedSeverity = maxConfidence > 0.9 ? 'critical' : maxConfidence > 0.8 ? 'high' : maxConfidence > 0.6 ? 'medium' : 'low';
      
      setMitreData(evidence);
      setOverallSeverity(calculatedSeverity);
      setMitreData(evidence ? { ...evidence, overallSeverity } as any : null);
      setFlow(flowData || null);
      setWazuhAlerts(alerts.slice(0, 5));
      setTheHiveCases(cases.slice(0, 3));
      setLoading(false);
    });
  }, [params]);

  useEffect(() => {
    if (mitreData && svgRef.current) {
      renderForceGraph();
    }
  }, [mitreData]);

  const renderForceGraph = () => {
    if (!mitreData || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const width = 1000;
    const height = 600;

    svg.attr('width', width).attr('height', height);

    const nodes: ForceNode[] = [];
    const links: ForceLink[] = [];

    // Create tactic nodes
    mitreData.tactics.forEach((tactic) => {
      nodes.push({
        id: tactic.id,
        name: tactic.name,
        type: 'tactic',
        description: tactic.description,
      });
    });

    // Create technique nodes
    mitreData.techniques.forEach((technique) => {
      nodes.push({
        id: technique.id,
        name: technique.name,
        type: 'technique',
        severity: technique.confidence > 0.9 ? 'critical' : technique.confidence > 0.8 ? 'high' : technique.confidence > 0.6 ? 'medium' : 'low',
        description: technique.description,
      });

      links.push({
        source: technique.tacticId,
        target: technique.id,
      });
    });

    const simulation = d3
      .forceSimulation(nodes)
      .force(
        'link',
        d3.forceLink<ForceNode, ForceLink>(links).id((d) => d.id).distance(150)
      )
      .force('charge', d3.forceManyBody().strength(-400))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(50));

    const g = svg.append('g');

    // Add zoom behavior
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        g.attr('transform', event.transform.toString());
      });

    svg.call(zoom as any);

    // Create links
    const link = g
      .append('g')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', '#475569')
      .attr('stroke-width', 2)
      .attr('stroke-opacity', 0.6);

    // Create node groups
    const node = g
      .append('g')
      .selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
      .call(
        d3
          .drag<SVGGElement, ForceNode>()
          .on('start', dragstarted)
          .on('drag', dragged)
          .on('end', dragended)
      )
      .on('click', (event, d) => {
        if (d.type === 'technique') {
          setSelectedTechnique(d.id);
        }
      });

    // Add circles to nodes
    node
      .append('circle')
      .attr('r', (d) => (d.type === 'tactic' ? 40 : 30))
      .attr('fill', (d) => {
        if (d.type === 'tactic') return '#8b5cf6';
        const severity = d.severity || 'low';
        const colors = {
          low: '#22c55e',
          medium: '#f59e0b',
          high: '#ef4444',
          critical: '#ec4899',
        };
        return colors[severity as keyof typeof colors];
      })
      .attr('stroke', '#1e293b')
      .attr('stroke-width', 3)
      .attr('cursor', 'pointer')
      .style('filter', 'drop-shadow(0 0 10px rgba(139, 92, 246, 0.5))');

    // Add labels
    node
      .append('text')
      .text((d) => {
        if (d.type === 'tactic') return d.name?.split(' ')[0] || d.name || '';
        return d.id?.split('.')[1] || d.id || '';
      })
      .attr('text-anchor', 'middle')
      .attr('dy', 5)
      .attr('font-size', (d) => (d.type === 'tactic' ? '12px' : '10px'))
      .attr('font-weight', 'bold')
      .attr('fill', '#fff')
      .attr('pointer-events', 'none');

    // Add title tooltips
    node.append('title').text((d) => `${d.name || ''}\n${d.description || ''}`);

    simulation.on('tick', () => {
      link
        .attr('x1', (d) => (d.source as ForceNode).x || 0)
        .attr('y1', (d) => (d.source as ForceNode).y || 0)
        .attr('x2', (d) => (d.target as ForceNode).x || 0)
        .attr('y2', (d) => (d.target as ForceNode).y || 0);

      node.attr('transform', (d) => `translate(${d.x || 0},${d.y || 0})`);
    });

    function dragstarted(event: any, d: ForceNode) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: ForceNode) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: ForceNode) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }
  };

  const getSeverityColor = (severity: string) => {
    const colors = {
      low: 'text-green-400 bg-green-400/20 border-green-400/50',
      medium: 'text-amber-400 bg-amber-400/20 border-amber-400/50',
      high: 'text-red-400 bg-red-400/20 border-red-400/50',
      critical: 'text-cyber-pink bg-cyber-pink/20 border-cyber-pink/50',
    };
    return colors[severity as keyof typeof colors] || colors.low;
  };

  const selectedTechniqueData = mitreData?.techniques.find((t) => t.id === selectedTechnique);

  if (loading || !mitreData || !flow) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 border-2 border-cyber-blue border-t-transparent rounded-full animate-spin" />
          <span className="text-muted-foreground">Loading MITRE evidence...</span>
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
            <h1 className="text-3xl font-bold text-cyber-green mb-2">MITRE ATT&CK Deep Dive</h1>
            <p className="text-muted-foreground">
              Flow {flow.flowId} • {flow.srcIp} → {flow.dstIp}
            </p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-4 gap-4">
          <Card className="glass-panel cyber-border">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Tactics Detected</div>
                  <div className="text-3xl font-bold text-cyber-purple">{mitreData.tactics.length}</div>
                </div>
                <Target className="w-10 h-10 text-cyber-purple opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-panel cyber-border">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Techniques</div>
                  <div className="text-3xl font-bold text-cyber-blue">
                    {mitreData.techniques.length}
                  </div>
                </div>
                <Shield className="w-10 h-10 text-cyber-blue opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-panel cyber-border">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Overall Severity</div>
                  <div
                    className={`inline-block px-2 py-1 rounded text-xs font-bold uppercase border ${getSeverityColor(
                      overallSeverity
                    )}`}
                  >
                    {overallSeverity}
                  </div>
                </div>
                <AlertTriangle className="w-10 h-10 text-red-400 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-panel cyber-border">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Evidence Items</div>
                  <div className="text-3xl font-bold text-cyber-green">
                    {mitreData.evidence.length}
                  </div>
                </div>
                <FileText className="w-10 h-10 text-cyber-green opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Force Graph */}
          <div className="col-span-2">
            <Card className="glass-panel cyber-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-cyber-purple">
                  <Target className="w-5 h-5" />
                  ATT&CK Technique Graph
                  <span className="text-xs text-muted-foreground ml-auto">Click nodes for details • Drag to explore</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-black/40 rounded-lg overflow-hidden">
                  <svg ref={svgRef}></svg>
                </div>
                <div className="mt-4 flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-purple-500" />
                    <span>Tactic</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span>Low</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                    <span>Medium</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <span>High</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-pink-500" />
                    <span>Critical</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Evidence Panel */}
          <div>
            <Card className="glass-panel cyber-border h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-cyber-green">
                  <FileText className="w-5 h-5" />
                  Evidence Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedTechniqueData ? (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Technique</div>
                      <div className="font-semibold text-cyber-blue">{selectedTechniqueData.name}</div>
                      <div className="text-xs text-muted-foreground mt-1">{selectedTechniqueData.id}</div>
                    </div>

                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Confidence</div>
                      <div className="text-lg font-bold text-cyber-green">
                        {(selectedTechniqueData.confidence * 100).toFixed(1)}%
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-muted-foreground mb-2">Description</div>
                      <div className="text-xs">{selectedTechniqueData.description}</div>
                    </div>

                    <div>
                      <div className="text-xs text-muted-foreground mb-2">
                        Evidence ({selectedTechniqueData.evidence?.length || 0})
                      </div>
                      <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
                        {selectedTechniqueData.evidence?.map((ev, idx) => (
                          <div key={idx} className="p-2 bg-black/40 rounded border border-cyber-blue/20 text-xs">
                            <div className="text-muted-foreground">{ev}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-muted-foreground mb-2">Mitigations</div>
                      <div className="space-y-1">
                        {selectedTechniqueData.mitigations?.map((mit, idx) => (
                          <div key={idx} className="text-xs flex items-center gap-2">
                            <div className="w-1 h-1 rounded-full bg-cyber-purple" />
                            {mit}
                          </div>
                        ))}
                      </div>
                    </div>

                    <a
                      href={`https://attack.mitre.org/techniques/${selectedTechniqueData.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-xs text-cyber-blue hover:text-cyber-green transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      View on MITRE ATT&CK
                    </a>
                  </motion.div>
                ) : (
                  <div className="text-sm text-muted-foreground text-center py-8">
                    Click a technique node in the graph to view evidence details
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Related Alerts & Cases */}
        <div className="grid grid-cols-2 gap-6">
          {/* Wazuh Alerts */}
          <Card className="glass-panel cyber-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-400">
                <Activity className="w-5 h-5" />
                Related Wazuh Alerts ({wazuhAlerts.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {wazuhAlerts.length > 0 ? (
                <div className="space-y-2">
                  {wazuhAlerts.map((alert) => (
                    <div key={alert.id} className="p-3 bg-black/40 rounded border border-amber-400/20">
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className={`text-xs px-2 py-1 rounded uppercase font-semibold ${
                            alert.rule.level >= 10
                              ? 'bg-red-500/20 text-red-400'
                              : alert.rule.level >= 7
                              ? 'bg-amber-500/20 text-amber-400'
                              : 'bg-green-500/20 text-green-400'
                          }`}
                        >
                          Level {alert.rule.level}
                        </div>
                        <span className="text-xs text-muted-foreground">{new Date(alert.timestamp).toLocaleString()}</span>
                      </div>
                      <div className="text-sm font-semibold mb-1">{alert.rule.description}</div>
                      <div className="text-xs text-muted-foreground">
                        {alert.agent.ip} → {alert.data?.dstip || 'N/A'}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-muted-foreground text-center py-4">No related Wazuh alerts found</div>
              )}
            </CardContent>
          </Card>

          {/* TheHive Cases */}
          <Card className="glass-panel cyber-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-cyber-blue">
                <Eye className="w-5 h-5" />
                Related TheHive Cases ({theHiveCases.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {theHiveCases.length > 0 ? (
                <div className="space-y-2">
                  {theHiveCases.map((c) => (
                    <div key={c.id} className="p-3 bg-black/40 rounded border border-cyber-blue/20">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-semibold text-sm">#{c.id}</div>
                        <div
                          className={`text-xs px-2 py-1 rounded uppercase font-semibold ${
                            c.status === 'Open'
                              ? 'bg-green-500/20 text-green-400'
                              : c.status === 'InProgress'
                              ? 'bg-amber-500/20 text-amber-400'
                              : 'bg-slate-500/20 text-slate-400'
                          }`}
                        >
                          {c.status}
                        </div>
                      </div>
                      <div className="text-sm mb-1">{c.title}</div>
                      <div className="text-xs text-muted-foreground">
                        TLP: {c.tlp} • Severity: {c.severity}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-muted-foreground text-center py-4">No related TheHive cases found</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Link
            href={`/dashboard/flow/${flowId}`}
            className="px-4 py-2 bg-cyber-purple/20 text-cyber-purple rounded border border-cyber-purple/50 hover:bg-cyber-purple/30 transition-colors"
          >
            View Flow Timeline
          </Link>
          <Link
            href="/dashboard/flows"
            className="px-4 py-2 bg-cyber-blue/20 text-cyber-blue rounded border border-cyber-blue/50 hover:bg-cyber-blue/30 transition-colors"
          >
            Back to Flows
          </Link>
          <button
            className="px-4 py-2 bg-cyber-green/20 text-cyber-green rounded border border-cyber-green/50 hover:bg-cyber-green/30 transition-colors flex items-center gap-2"
            onClick={() =>
              alert(
                `Create TheHive case with:\n- ${mitreData.tactics.length} tactics\n- ${mitreData.techniques.length} techniques\n- ${mitreData.evidence.length} evidence items`
              )
            }
          >
            <Flag className="w-4 h-4" />
            Create TheHive Case
          </button>
        </div>
      </div>
    </div>
  );
}
