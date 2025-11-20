'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getFlows } from '@/lib/api-advanced';
import type { Flow } from '@/types';
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowRight,
  ExternalLink,
  Download,
  Flag,
  Search,
  Filter,
  ChevronDown,
} from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

export default function FlowTable() {
  const router = useRouter();
  const [flows, setFlows] = useState<Flow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFlow, setSelectedFlow] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; flowId: string } | null>(null);
  
  useEffect(() => {
    const fetchData = () => {
      setLoading(true);
      const response = getFlows(page, 50);
      setFlows(response.data);
      setLoading(false);
    };
    
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [page]);
  
  const filteredFlows = useMemo(() => {
    if (!searchTerm) return flows;
    
    const term = searchTerm.toLowerCase();
    return flows.filter(
      (f) =>
        f.flowId.toLowerCase().includes(term) ||
        f.srcIp.includes(term) ||
        f.dstIp.includes(term) ||
        f.tier2.label.toLowerCase().includes(term) ||
        f.rl.action.toLowerCase().includes(term)
    );
  }, [flows, searchTerm]);
  
  const handleRowClick = (flowId: string) => {
    router.push(`/dashboard/flow/${flowId}`);
  };
  
  const handleContextMenu = (e: React.MouseEvent, flowId: string) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, flowId });
  };
  
  const closeContextMenu = () => setContextMenu(null);
  
  useEffect(() => {
    document.addEventListener('click', closeContextMenu);
    return () => document.removeEventListener('click', closeContextMenu);
  }, []);
  
  const getActionBadge = (action: string) => {
    const colors = {
      allow: 'bg-cyber-green/20 text-cyber-green border-cyber-green/50',
      block: 'bg-red-500/20 text-red-400 border-red-500/50',
      redirect: 'bg-cyber-purple/20 text-cyber-purple border-cyber-purple/50',
      quarantine: 'bg-amber-500/20 text-amber-400 border-amber-500/50',
    };
    return colors[action as keyof typeof colors] || 'bg-gray-500/20 text-gray-400 border-gray-500/50';
  };
  
  const getPEOIcon = (decision: string) => {
    if (decision === 'approved') return <CheckCircle className="w-4 h-4 text-cyber-green" />;
    if (decision === 'modified') return <AlertTriangle className="w-4 h-4 text-amber-400" />;
    return <XCircle className="w-4 h-4 text-red-400" />;
  };
  
  const getCortexStatusColor = (status: string) => {
    const colors = {
      pending: 'text-gray-400',
      executing: 'text-cyber-blue animate-pulse',
      completed: 'text-cyber-green',
      failed: 'text-red-400',
      rolled_back: 'text-amber-400',
    };
    return colors[status as keyof typeof colors] || 'text-gray-400';
  };
  
  return (
    <div className="space-y-4">
      <Card className="glass-panel cyber-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-cyber-green">
              <Shield className="w-5 h-5" />
              Flow Analysis Table
            </CardTitle>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search flows..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64 bg-black/40"
                />
              </div>
              <div className="text-sm text-muted-foreground">
                {filteredFlows.length} flows
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto custom-scrollbar">
            <Table>
              <TableHeader>
                <TableRow className="border-cyber-blue/30 hover:bg-transparent">
                  <TableHead className="text-cyber-blue font-semibold">Flow ID</TableHead>
                  <TableHead className="text-cyber-blue font-semibold">Time</TableHead>
                  <TableHead className="text-cyber-blue font-semibold">Source</TableHead>
                  <TableHead className="text-cyber-blue font-semibold">Destination</TableHead>
                  <TableHead className="text-cyber-blue font-semibold">Protocol</TableHead>
                  <TableHead className="text-cyber-blue font-semibold">Bytes</TableHead>
                  <TableHead className="text-cyber-blue font-semibold">Tier-1</TableHead>
                  <TableHead className="text-cyber-blue font-semibold">Tier-2</TableHead>
                  <TableHead className="text-cyber-blue font-semibold">MITRE</TableHead>
                  <TableHead className="text-cyber-blue font-semibold">RL Action</TableHead>
                  <TableHead className="text-cyber-blue font-semibold">PEO</TableHead>
                  <TableHead className="text-cyber-blue font-semibold">Cortex</TableHead>
                  <TableHead className="text-cyber-blue font-semibold">Honeypot</TableHead>
                  <TableHead className="text-cyber-blue font-semibold">Alerts</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={14} className="text-center py-8">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-cyber-blue border-t-transparent rounded-full animate-spin" />
                        <span className="text-muted-foreground">Loading flows...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredFlows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={14} className="text-center py-8 text-muted-foreground">
                      No flows found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredFlows.map((flow) => (
                    <TableRow
                      key={flow.flowId}
                      onClick={() => handleRowClick(flow.flowId)}
                      onContextMenu={(e) => handleContextMenu(e, flow.flowId)}
                      className={`
                        border-cyber-blue/20 hover:bg-cyber-blue/5 cursor-pointer transition-colors
                        ${selectedFlow === flow.flowId ? 'bg-cyber-blue/10' : ''}
                      `}
                    >
                      {/* Flow ID */}
                      <TableCell className="font-mono text-sm text-cyber-blue">
                        {flow.flowId}
                      </TableCell>
                      
                      {/* Timestamp */}
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(flow.timestamp).toLocaleTimeString()}
                      </TableCell>
                      
                      {/* Source IP */}
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-mono text-sm">{flow.srcIp}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            <span>{flow.srcGeo}</span>
                            <span>•</span>
                            <span className="truncate max-w-[100px]">{flow.srcAsn?.split(' ')[1]}</span>
                          </div>
                        </div>
                      </TableCell>
                      
                      {/* Destination */}
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-mono text-sm">{flow.dstIp}</div>
                          {flow.dstHostname && (
                            <div className="text-xs text-muted-foreground truncate max-w-[150px]">
                              {flow.dstHostname}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      
                      {/* Protocol & Ports */}
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm font-semibold">{flow.protocol}</div>
                          <div className="text-xs text-muted-foreground">
                            {flow.srcPort} → {flow.dstPort}
                          </div>
                        </div>
                      </TableCell>
                      
                      {/* Bytes */}
                      <TableCell className="text-sm">
                        {(flow.bytes / 1024).toFixed(1)} KB
                      </TableCell>
                      
                      {/* Tier-1 Score with Sparkline */}
                      <TableCell>
                        <div className="space-y-1">
                          <div className={`text-sm font-bold ${
                            flow.tier1.score > 0.8 ? 'text-red-400' :
                            flow.tier1.score > 0.5 ? 'text-amber-400' :
                            'text-cyber-green'
                          }`}>
                            {flow.tier1.score.toFixed(3)}
                          </div>
                          <ResponsiveContainer width={60} height={20}>
                            <LineChart data={flow.tier1.sparkline.map((v, i) => ({ v }))}>
                              <Line
                                type="monotone"
                                dataKey="v"
                                stroke={flow.tier1.score > 0.8 ? '#f87171' : '#00ff88'}
                                strokeWidth={1}
                                dot={false}
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </TableCell>
                      
                      {/* Tier-2 Label & Confidence */}
                      <TableCell>
                        <div
                          className="cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (flow.tier2.mitreTechniques.length > 0) {
                              router.push(`/dashboard/mitre/${flow.flowId}`);
                            }
                          }}
                        >
                          <div className={`
                            inline-block px-2 py-1 rounded text-xs font-semibold uppercase
                            ${flow.tier2.label === 'malicious' ? 'bg-red-500/20 text-red-400 border border-red-500/50' :
                              flow.tier2.label === 'suspicious' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50' :
                              flow.tier2.label === 'benign' ? 'bg-cyber-green/20 text-cyber-green border border-cyber-green/50' :
                              'bg-gray-500/20 text-gray-400 border border-gray-500/50'}
                          `}>
                            {flow.tier2.label}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1">
                            {(flow.tier2.confidence * 100).toFixed(1)}%
                          </div>
                        </div>
                      </TableCell>
                      
                      {/* MITRE Techniques */}
                      <TableCell>
                        {flow.tier2.mitreTechniques.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {flow.tier2.mitreTechniques.slice(0, 2).map((tech, idx) => (
                              <span
                                key={`${flow.flowId}-${tech}-${idx}`}
                                className="px-2 py-0.5 bg-red-500/20 text-red-400 rounded text-xs font-mono border border-red-500/30"
                                title={`MITRE ${tech}`}
                              >
                                {tech}
                              </span>
                            ))}
                            {flow.tier2.mitreTechniques.length > 2 && (
                              <span className="text-xs text-muted-foreground">
                                +{flow.tier2.mitreTechniques.length - 2}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      
                      {/* RL Action */}
                      <TableCell>
                        <div className="space-y-1">
                          <div className={`
                            inline-block px-2 py-1 rounded text-xs font-semibold uppercase border
                            ${getActionBadge(flow.rl.action)}
                          `}>
                            {flow.rl.action}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {(flow.rl.confidence * 100).toFixed(0)}%
                          </div>
                        </div>
                      </TableCell>
                      
                      {/* PEO Decision */}
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getPEOIcon(flow.peo.decision)}
                          <div className="text-xs capitalize">{flow.peo.decision}</div>
                        </div>
                      </TableCell>
                      
                      {/* Cortex Status */}
                      <TableCell>
                        <div className={`text-xs font-semibold ${getCortexStatusColor(flow.cortex.status)}`}>
                          {flow.cortex.status.replace('_', ' ')}
                        </div>
                        {flow.cortex.responderName && (
                          <div className="text-xs text-muted-foreground mt-1 truncate max-w-[100px]">
                            {flow.cortex.responderName.split('_')[0]}
                          </div>
                        )}
                      </TableCell>
                      
                      {/* Honeypot */}
                      <TableCell>
                        {flow.honeypot.captured ? (
                          <div
                            className="cursor-pointer hover:opacity-80"
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/dashboard/honeypot/${flow.honeypot.sessionId}`);
                            }}
                          >
                            <div className="flex items-center gap-1 text-cyber-purple">
                              <CheckCircle className="w-4 h-4" />
                              <span className="text-xs font-semibold">YES</span>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {flow.honeypot.interactionCount} events
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      
                      {/* Alerts & Cases */}
                      <TableCell>
                        <div className="space-y-1">
                          {flow.wazuhAlertId && (
                            <div className="flex items-center gap-1 text-xs text-amber-400 hover:underline cursor-pointer">
                              <AlertTriangle className="w-3 h-3" />
                              <span>Wazuh</span>
                            </div>
                          )}
                          {flow.theHiveCaseId && (
                            <div className="flex items-center gap-1 text-xs text-cyber-blue hover:underline cursor-pointer">
                              <Flag className="w-3 h-3" />
                              <span>TheHive</span>
                            </div>
                          )}
                          {!flow.wazuhAlertId && !flow.theHiveCaseId && (
                            <span className="text-xs text-muted-foreground">-</span>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          
          {/* Pagination */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-cyber-blue/20">
            <div className="text-sm text-muted-foreground">
              Page {page} of {Math.ceil(200 / 50)}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="px-4 py-2 bg-cyber-blue/20 text-cyber-blue rounded border border-cyber-blue/50 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-cyber-blue/30 transition-colors"
              >
                Previous
              </button>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page >= Math.ceil(200 / 50)}
                className="px-4 py-2 bg-cyber-blue/20 text-cyber-blue rounded border border-cyber-blue/50 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-cyber-blue/30 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Context Menu */}
      <AnimatePresence>
        {contextMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.1 }}
            className="fixed z-50 glass-panel cyber-border rounded-lg p-2 min-w-[200px]"
            style={{ top: contextMenu.y, left: contextMenu.x }}
          >
            <div className="space-y-1">
              <button
                onClick={() => {
                  alert('Create TheHive Case for ' + contextMenu.flowId);
                  closeContextMenu();
                }}
                className="w-full text-left px-3 py-2 hover:bg-cyber-blue/20 rounded text-sm transition-colors"
              >
                <Flag className="w-4 h-4 inline mr-2" />
                Create TheHive Case
              </button>
              <button
                onClick={() => {
                  alert('Force RL Re-evaluate for ' + contextMenu.flowId);
                  closeContextMenu();
                }}
                className="w-full text-left px-3 py-2 hover:bg-cyber-blue/20 rounded text-sm transition-colors"
              >
                <ArrowRight className="w-4 h-4 inline mr-2" />
                Force RL Re-evaluate
              </button>
              <button
                onClick={() => {
                  alert('Mark False Positive: ' + contextMenu.flowId);
                  closeContextMenu();
                }}
                className="w-full text-left px-3 py-2 hover:bg-cyber-blue/20 rounded text-sm transition-colors"
              >
                <XCircle className="w-4 h-4 inline mr-2" />
                Mark False Positive
              </button>
              <button
                onClick={() => {
                  alert('Download PCAP for ' + contextMenu.flowId);
                  closeContextMenu();
                }}
                className="w-full text-left px-3 py-2 hover:bg-cyber-blue/20 rounded text-sm transition-colors"
              >
                <Download className="w-4 h-4 inline mr-2" />
                Download PCAP
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
