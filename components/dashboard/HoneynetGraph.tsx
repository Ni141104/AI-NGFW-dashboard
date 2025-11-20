'use client';

import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HoneynetNode, HoneynetEdge } from '@/types';
import { getHoneynetMap } from '@/lib/api';
import { Network } from 'lucide-react';
import * as d3 from 'd3-force';

export default function HoneynetGraph() {
  const [data, setData] = useState<{ nodes: HoneynetNode[]; edges: HoneynetEdge[] }>({ nodes: [], edges: [] });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simulationRef = useRef<any>(null);

  useEffect(() => {
    setData(getHoneynetMap());
    
    const interval = setInterval(() => {
      setData(getHoneynetMap());
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!canvasRef.current || data.nodes.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Create a map for quick node lookup
    const nodeMap = new Map(data.nodes.map(node => [node.id, node]));

    // Prepare nodes with positions
    const nodes = data.nodes.map(node => ({
      ...node,
      x: width / 2 + (Math.random() - 0.5) * width * 0.8,
      y: height / 2 + (Math.random() - 0.5) * height * 0.8,
      vx: 0,
      vy: 0,
    }));

    // Prepare links
    const links = data.edges.map(edge => ({
      source: nodes.find(n => n.id === edge.source)!,
      target: nodes.find(n => n.id === edge.target)!,
      weight: edge.weight,
    })).filter(link => link.source && link.target);

    // Create force simulation
    const simulation = d3.forceSimulation(nodes as any)
      .force('link', d3.forceLink(links as any).distance(100).strength(0.5))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(30));

    simulationRef.current = simulation;

    const getSeverityColor = (severity: string) => {
      switch (severity) {
        case 'critical': return '#ef4444';
        case 'high': return '#f97316';
        case 'medium': return '#eab308';
        case 'low': return '#3b82f6';
        default: return '#6b7280';
      }
    };

    const getNodeSize = (count: number) => {
      return Math.min(Math.max(count / 5 + 5, 8), 25);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw links
      ctx.strokeStyle = 'rgba(0, 243, 255, 0.3)';
      ctx.lineWidth = 1;
      
      links.forEach(link => {
        const source = link.source as any;
        const target = link.target as any;
        
        ctx.beginPath();
        ctx.moveTo(source.x, source.y);
        ctx.lineTo(target.x, target.y);
        ctx.stroke();
      });

      // Draw nodes
      nodes.forEach(node => {
        const nodeData = nodeMap.get(node.id);
        if (!nodeData) return;

        const size = getNodeSize(nodeData.attackCount);
        const color = getSeverityColor(nodeData.severity);

        // Glow effect
        ctx.shadowBlur = 15;
        ctx.shadowColor = color;

        // Node circle
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(node.x!, node.y!, size, 0, 2 * Math.PI);
        ctx.fill();

        // Reset shadow
        ctx.shadowBlur = 0;

        // Inner circle
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.beginPath();
        ctx.arc(node.x!, node.y!, size * 0.6, 0, 2 * Math.PI);
        ctx.fill();

        // IP label
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(nodeData.ip.split('.').slice(0, 2).join('.'), node.x!, node.y! + size + 12);
      });
    };

    simulation.on('tick', draw);

    return () => {
      simulation.stop();
    };
  }, [data]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.7 }}
    >
      <Card className="glass-panel cyber-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-cyber-purple">
            <Network className="w-5 h-5" />
            Honeynet Activity Map
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <canvas
              ref={canvasRef}
              width={1000}
              height={500}
              className="w-full h-auto bg-black/20 rounded-lg"
            />
            <div className="mt-4 flex items-center justify-center gap-6 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-blue-500" />
                <span className="text-xs text-muted-foreground">Low Severity</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-yellow-500" />
                <span className="text-xs text-muted-foreground">Medium Severity</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-orange-500" />
                <span className="text-xs text-muted-foreground">High Severity</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-red-500" />
                <span className="text-xs text-muted-foreground">Critical Severity</span>
              </div>
            </div>
            <div className="mt-2 text-center text-xs text-muted-foreground">
              Node size represents attack frequency • Lines show connection patterns
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
