'use client';

import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getMITREGraphData } from '@/lib/api';
import { Target } from 'lucide-react';
import * as d3 from 'd3-force';

export default function MITREGraph() {
  const [data, setData] = useState<any>({ tactics: [], techniques: [], edges: [] });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [hoveredNode, setHoveredNode] = useState<any>(null);

  useEffect(() => {
    setData(getMITREGraphData());
    
    const interval = setInterval(() => {
      setData(getMITREGraphData());
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!canvasRef.current || data.tactics.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Prepare nodes - tactics as parent nodes, techniques as child nodes
    const allNodes = [
      ...data.tactics.map((t: any) => ({
        ...t,
        type: 'tactic',
        x: width / 2 + (Math.random() - 0.5) * width * 0.3,
        y: height / 2 + (Math.random() - 0.5) * height * 0.3,
        size: 30,
      })),
      ...data.techniques.map((t: any) => ({
        ...t,
        type: 'technique',
        x: width / 2 + (Math.random() - 0.5) * width * 0.6,
        y: height / 2 + (Math.random() - 0.5) * height * 0.6,
        size: Math.max(8, Math.min(t.frequency / 2, 20)),
      })),
    ];

    const nodeMap = new Map(allNodes.map(node => [node.id, node]));

    // Prepare links
    const links = data.edges.map((edge: any) => ({
      source: nodeMap.get(edge.source)!,
      target: nodeMap.get(edge.target)!,
    })).filter((link: any) => link.source && link.target);

    // Create force simulation
    const simulation = d3.forceSimulation(allNodes as any)
      .force('link', d3.forceLink(links as any).distance(80).strength(0.5))
      .force('charge', d3.forceManyBody().strength((d: any) => d.type === 'tactic' ? -500 : -200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius((d: any) => d.size + 10));

    const getSeverityColor = (severity: number) => {
      if (severity > 0.8) return '#ef4444';
      if (severity > 0.6) return '#f97316';
      if (severity > 0.4) return '#eab308';
      if (severity > 0.2) return '#3b82f6';
      return '#6b7280';
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw links
      ctx.strokeStyle = 'rgba(0, 243, 255, 0.2)';
      ctx.lineWidth = 1;
      
      links.forEach((link: any) => {
        ctx.beginPath();
        ctx.moveTo(link.source.x, link.source.y);
        ctx.lineTo(link.target.x, link.target.y);
        ctx.stroke();
      });

      // Draw nodes
      allNodes.forEach((node: any) => {
        const isHovered = hoveredNode?.id === node.id;
        const isSelected = selectedNode?.id === node.id;

        if (node.type === 'tactic') {
          // Draw tactic nodes (larger, parent nodes)
          ctx.shadowBlur = isHovered || isSelected ? 20 : 10;
          ctx.shadowColor = node.color;
          
          ctx.fillStyle = node.color;
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.size, 0, 2 * Math.PI);
          ctx.fill();

          ctx.shadowBlur = 0;
          
          // Inner circle
          ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.size * 0.6, 0, 2 * Math.PI);
          ctx.fill();

          // Label
          ctx.fillStyle = '#e2e8f0';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(node.id, node.x, node.y + node.size + 15);
        } else {
          // Draw technique nodes (smaller, child nodes)
          const color = getSeverityColor(node.severity);
          
          ctx.shadowBlur = isHovered || isSelected ? 15 : 8;
          ctx.shadowColor = color;
          
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.size, 0, 2 * Math.PI);
          ctx.fill();

          ctx.shadowBlur = 0;

          // Inner circle
          ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.size * 0.5, 0, 2 * Math.PI);
          ctx.fill();

          // Label (technique ID)
          if (isHovered || isSelected) {
            ctx.fillStyle = '#e2e8f0';
            ctx.font = '10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(node.id, node.x, node.y + node.size + 12);
          }
        }
      });
    };

    const handleMouseMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      let found = false;
      for (const node of allNodes) {
        const dx = x - node.x;
        const dy = y - node.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < node.size) {
          setHoveredNode(node);
          canvas.style.cursor = 'pointer';
          found = true;
          break;
        }
      }

      if (!found) {
        setHoveredNode(null);
        canvas.style.cursor = 'default';
      }
    };

    const handleClick = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      for (const node of allNodes) {
        const dx = x - node.x;
        const dy = y - node.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < node.size) {
          setSelectedNode(node);
          break;
        }
      }
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('click', handleClick);

    simulation.on('tick', draw);

    return () => {
      simulation.stop();
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('click', handleClick);
    };
  }, [data, hoveredNode, selectedNode]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="glass-panel cyber-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-cyber-pink">
            <Target className="w-5 h-5" />
            MITRE ATT&CK Classification Graph
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Graph Canvas */}
            <div className="lg:col-span-2">
              <canvas
                ref={canvasRef}
                width={800}
                height={600}
                className="w-full h-auto bg-black/20 rounded-lg"
              />
              <div className="mt-4 flex items-center justify-center gap-6 flex-wrap text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-blue-500" />
                  <span className="text-muted-foreground">Tactic</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-gray-500" />
                  <span className="text-muted-foreground">Low (0-20%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-blue-500" />
                  <span className="text-muted-foreground">Medium (20-40%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-yellow-500" />
                  <span className="text-muted-foreground">Elevated (40-60%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-orange-500" />
                  <span className="text-muted-foreground">High (60-80%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full bg-red-500" />
                  <span className="text-muted-foreground">Critical (80-100%)</span>
                </div>
              </div>
              <div className="mt-2 text-center text-xs text-muted-foreground">
                Node size = detection frequency • Node glow = severity • Click nodes for details
              </div>
            </div>

            {/* Details Panel */}
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold mb-3">Node Details</h3>
                {selectedNode ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 rounded-lg bg-black/40 border border-cyber-blue/30 space-y-3"
                  >
                    {selectedNode.type === 'tactic' ? (
                      <>
                        <div>
                          <div className="text-xs text-muted-foreground">Tactic ID</div>
                          <div className="text-lg font-bold text-cyber-blue">{selectedNode.id}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Name</div>
                          <div className="font-semibold">{selectedNode.name}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Associated Techniques</div>
                          <div className="text-2xl font-bold text-cyber-green">
                            {data.techniques.filter((t: any) => t.tacticId === selectedNode.id).length}
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <div className="text-xs text-muted-foreground">Technique ID</div>
                          <div className="text-lg font-bold font-mono text-cyber-blue">{selectedNode.id}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Name</div>
                          <div className="font-semibold text-sm">{selectedNode.name}</div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <div className="text-xs text-muted-foreground">Severity</div>
                            <div className="text-xl font-bold text-orange-500">
                              {(selectedNode.severity * 100).toFixed(0)}%
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-muted-foreground">Frequency</div>
                            <div className="text-xl font-bold text-cyber-green">{selectedNode.frequency}</div>
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Detection Reason</div>
                          <div className="text-sm">{selectedNode.detectionReason}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Description</div>
                          <div className="text-xs text-muted-foreground leading-relaxed">
                            {selectedNode.description}
                          </div>
                        </div>
                      </>
                    )}
                  </motion.div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground text-sm">
                    Click on a node to view details
                  </div>
                )}
              </div>

              {/* Top Techniques */}
              <div>
                <h3 className="text-sm font-semibold mb-3">Top Detected Techniques</h3>
                <div className="space-y-2">
                  {data.techniques
                    .sort((a: any, b: any) => b.frequency - a.frequency)
                    .slice(0, 5)
                    .map((tech: any, index: number) => (
                      <motion.div
                        key={tech.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        onClick={() => setSelectedNode(tech)}
                        className="p-2 rounded bg-black/40 hover:bg-cyber-blue/10 cursor-pointer transition-all border border-cyber-blue/20"
                      >
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-mono text-cyber-blue">{tech.id}</div>
                          <div className="text-sm font-bold text-cyber-green">{tech.frequency}</div>
                        </div>
                        <div className="text-xs text-muted-foreground truncate">{tech.name}</div>
                      </motion.div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
