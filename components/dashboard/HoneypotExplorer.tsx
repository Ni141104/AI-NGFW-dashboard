'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getHoneypotSessions, getHoneypotAttackChain, getHoneypotFeedback } from '@/lib/api';
import { Hexagon, ArrowRight, Terminal, Bug } from 'lucide-react';
import * as d3 from 'd3-force';

export default function HoneypotExplorer() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedSession, setSelectedSession] = useState<any>(null);
  const [attackChain, setAttackChain] = useState<any>({ nodes: [], edges: [] });
  const [feedback, setFeedback] = useState<any>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setSessions(getHoneypotSessions(8));
    setAttackChain(getHoneypotAttackChain());
    setFeedback(getHoneypotFeedback());
    
    const interval = setInterval(() => {
      setSessions(prev => {
        const newSessions = getHoneypotSessions(1);
        return [...newSessions, ...prev].slice(0, 10);
      });
      setFeedback(getHoneypotFeedback());
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (sessions.length > 0 && !selectedSession) {
      setSelectedSession(sessions[0]);
    }
  }, [sessions, selectedSession]);

  // D3 Attack Chain Visualization
  useEffect(() => {
    if (!canvasRef.current || attackChain.nodes.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    const nodes = attackChain.nodes.map((n: any) => ({
      ...n,
      x: width / 2 + (Math.random() - 0.5) * width * 0.6,
      y: height / 2 + (Math.random() - 0.5) * height * 0.6,
    }));

    const nodeMap = new Map(nodes.map((node: any) => [node.id, node]));

    const links = attackChain.edges.map((edge: any) => ({
      source: nodeMap.get(edge.source)!,
      target: nodeMap.get(edge.target)!,
      action: edge.action,
    })).filter((link: any) => link.source && link.target);

    const simulation = d3.forceSimulation(nodes as any)
      .force('link', d3.forceLink(links as any).distance(120).strength(1))
      .force('charge', d3.forceManyBody().strength(-400))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(40));

    const getNodeColor = (type: string) => {
      switch (type) {
        case 'attacker': return '#ff0080';
        case 'entry': return '#f97316';
        case 'exploit': return '#eab308';
        case 'service': return '#3b82f6';
        case 'payload': return '#b026ff';
        default: return '#6b7280';
      }
    };

    const getNodeSize = (type: string) => {
      return type === 'attacker' ? 25 : 20;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw links with arrows
      links.forEach((link: any) => {
        const dx = link.target.x - link.source.x;
        const dy = link.target.y - link.source.y;
        const angle = Math.atan2(dy, dx);
        const targetRadius = getNodeSize(link.target.type);

        // Line
        ctx.strokeStyle = 'rgba(176, 38, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(link.source.x, link.source.y);
        ctx.lineTo(
          link.target.x - Math.cos(angle) * targetRadius,
          link.target.y - Math.sin(angle) * targetRadius
        );
        ctx.stroke();

        // Arrow
        const arrowSize = 10;
        ctx.fillStyle = '#b026ff';
        ctx.beginPath();
        ctx.moveTo(
          link.target.x - Math.cos(angle) * targetRadius,
          link.target.y - Math.sin(angle) * targetRadius
        );
        ctx.lineTo(
          link.target.x - Math.cos(angle - Math.PI / 6) * (targetRadius + arrowSize),
          link.target.y - Math.sin(angle - Math.PI / 6) * (targetRadius + arrowSize)
        );
        ctx.lineTo(
          link.target.x - Math.cos(angle + Math.PI / 6) * (targetRadius + arrowSize),
          link.target.y - Math.sin(angle + Math.PI / 6) * (targetRadius + arrowSize)
        );
        ctx.closePath();
        ctx.fill();

        // Action label
        const midX = (link.source.x + link.target.x) / 2;
        const midY = (link.source.y + link.target.y) / 2;
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(link.action, midX, midY - 5);
      });

      // Draw nodes
      nodes.forEach((node: any) => {
        const color = getNodeColor(node.type);
        const size = getNodeSize(node.type);

        // Glow
        ctx.shadowBlur = 15;
        ctx.shadowColor = color;

        // Node circle
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(node.x, node.y, size, 0, 2 * Math.PI);
        ctx.fill();

        ctx.shadowBlur = 0;

        // Inner circle
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.arc(node.x, node.y, size * 0.6, 0, 2 * Math.PI);
        ctx.fill();

        // Label
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(node.type.toUpperCase(), node.x, node.y + size + 15);
        
        ctx.font = '9px sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(node.label.substring(0, 20), node.x, node.y + size + 28);
      });
    };

    simulation.on('tick', draw);

    return () => {
      simulation.stop();
    };
  }, [attackChain]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-500 bg-red-500/10 border-red-500/50';
      case 'high': return 'text-orange-500 bg-orange-500/10 border-orange-500/50';
      case 'medium': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/50';
      case 'low': return 'text-blue-500 bg-blue-500/10 border-blue-500/50';
      default: return 'text-gray-500 bg-gray-500/10 border-gray-500/50';
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="glass-panel cyber-border border-cyber-purple/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-cyber-purple">
            <Hexagon className="w-5 h-5" />
            Honeypot Activity Explorer
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* A. Session Viewer */}
            <div className="lg:col-span-1 space-y-4">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Terminal className="w-4 h-4" />
                Active Sessions
              </h3>
              <div className="space-y-2 max-h-[500px] overflow-y-auto custom-scrollbar">
                <AnimatePresence mode="popLayout">
                  {sessions.map((session, index) => (
                    <motion.div
                      key={session.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      onClick={() => setSelectedSession(session)}
                      className={`p-3 rounded-lg border cursor-pointer transition-all hover:scale-105 ${
                        selectedSession?.id === session.id
                          ? getSeverityColor(session.severity) + ' cyber-glow-purple'
                          : 'border-cyber-purple/30 bg-black/20'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="text-xs font-mono text-cyber-purple">{session.attackerIp}</div>
                        <span className={`text-xs px-2 py-1 rounded-full font-bold ${getSeverityColor(session.severity)}`}>
                          {session.severity.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-xs text-muted-foreground">{formatTime(session.timestamp)}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Duration: {formatDuration(session.duration)}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <Bug className="w-3 h-3 text-cyber-purple" />
                        <span className="text-xs">{session.exploits.length} exploits detected</span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* B. Attack Chain Graph */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Bug className="w-4 h-4" />
                Attack Chain Visualization
              </h3>
              <canvas
                ref={canvasRef}
                width={700}
                height={400}
                className="w-full h-auto bg-black/20 rounded-lg border border-cyber-purple/30"
              />
              
              {/* Session Details */}
              {selectedSession && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-lg bg-black/40 border border-cyber-purple/30 space-y-3"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Attacker IP</div>
                      <div className="font-mono text-cyber-purple">{selectedSession.attackerIp}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Session Duration</div>
                      <div className="font-mono">{formatDuration(selectedSession.duration)}</div>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-muted-foreground mb-2">Commands Executed ({selectedSession.commands.length})</div>
                    <div className="bg-black/60 p-2 rounded font-mono text-xs space-y-1 max-h-24 overflow-y-auto custom-scrollbar">
                      {selectedSession.commands.map((cmd: string, i: number) => (
                        <div key={i} className="text-cyber-green">$ {cmd}</div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-muted-foreground mb-2">Exploits Attempted</div>
                    <div className="flex flex-wrap gap-2">
                      {selectedSession.exploits.map((exploit: string, i: number) => (
                        <span key={i} className="px-2 py-1 rounded bg-red-500/20 text-red-500 text-xs">
                          {exploit}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-muted-foreground mb-2">Files Dropped</div>
                    <div className="flex flex-wrap gap-2">
                      {selectedSession.filesDropped.length > 0 ? (
                        selectedSession.filesDropped.map((file: string, i: number) => (
                          <span key={i} className="px-2 py-1 rounded bg-orange-500/20 text-orange-500 text-xs font-mono">
                            {file}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground">None</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-muted-foreground mb-2">Behaviors Detected</div>
                    <div className="flex flex-wrap gap-2">
                      {selectedSession.behaviorsDetected.map((behavior: string, i: number) => (
                        <span key={i} className="px-2 py-1 rounded bg-cyber-purple/20 text-cyber-purple text-xs">
                          {behavior}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* C. Honeypot → RL Feedback */}
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-6 rounded-lg border-2 border-cyber-purple/50 bg-gradient-to-r from-cyber-purple/10 to-transparent"
            >
              <h3 className="text-sm font-semibold flex items-center gap-2 mb-4">
                <ArrowRight className="w-4 h-4 text-cyber-purple animate-pulse" />
                Honeypot → RL Feedback Loop
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <div className="text-xs text-muted-foreground mb-2">Features Extracted</div>
                  <div className="space-y-1">
                    {feedback.features.map((feature: string, i: number) => (
                      <div key={i} className="text-xs px-2 py-1 rounded bg-black/40 text-cyber-purple">
                        • {feature}
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <div className="text-xs text-muted-foreground mb-2">Reward Update</div>
                  <div className="text-4xl font-bold text-cyber-purple">
                    +{feedback.rewardUpdate.toFixed(3)}
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    Intelligence gain from honeypot capture
                  </div>
                </div>
                
                <div>
                  <div className="text-xs text-muted-foreground mb-2">Threat Signatures Stored</div>
                  <div className="space-y-1">
                    {feedback.signatures.map((sig: string, i: number) => (
                      <div key={i} className="text-sm font-mono px-2 py-1 rounded bg-black/40 text-cyber-green">
                        {sig}
                      </div>
                    ))}
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    Updated at {formatTime(feedback.timestamp)}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
