'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getFlowTraces } from '@/lib/api';
import { GitBranch, ArrowRight, CheckCircle, AlertTriangle, XCircle, Flame } from 'lucide-react';

export default function FlowTrace() {
  const [flows, setFlows] = useState<any[]>([]);
  const [selectedFlow, setSelectedFlow] = useState<any>(null);

  useEffect(() => {
    const initialFlows = getFlowTraces(5);
    setFlows(initialFlows);
    setSelectedFlow(initialFlows[0]);
    
    const interval = setInterval(() => {
      setFlows(prev => {
        const newFlows = getFlowTraces(1);
        return [...newFlows, ...prev].slice(0, 10);
      });
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal': return 'border-cyber-green text-cyber-green bg-cyber-green/10';
      case 'suspicious': return 'border-yellow-500 text-yellow-500 bg-yellow-500/10';
      case 'malicious': return 'border-cyber-pink text-cyber-pink bg-cyber-pink/10';
      case 'zero-day': return 'border-cyber-purple text-cyber-purple bg-cyber-purple/10';
      default: return 'border-cyber-blue text-cyber-blue bg-cyber-blue/10';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'normal': return <CheckCircle className="w-4 h-4" />;
      case 'suspicious': return <AlertTriangle className="w-4 h-4" />;
      case 'malicious': return <XCircle className="w-4 h-4" />;
      case 'zero-day': return <Flame className="w-4 h-4" />;
      default: return <CheckCircle className="w-4 h-4" />;
    }
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'pass': return 'Passed';
      case 'escalate': return 'Escalated';
      case 'redirect': return 'Redirected';
      case 'block': return 'Blocked';
      default: return 'Processed';
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      fractionalSecondDigits: 3,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="glass-panel cyber-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-cyber-blue">
            <GitBranch className="w-5 h-5" />
            End-to-End Flow Trace Visualization
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Flow List */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-muted-foreground mb-3">Recent Flows</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
              {flows.slice(0, 5).map((flow, index) => (
                <motion.div
                  key={flow.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  onClick={() => setSelectedFlow(flow)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all hover:scale-105 ${
                    selectedFlow?.id === flow.id 
                      ? getStatusColor(flow.stages[flow.stages.length - 1].status) + ' cyber-glow'
                      : 'border-cyber-blue/30 bg-black/20'
                  }`}
                >
                  <div className="text-xs text-muted-foreground mb-1">Flow #{flows.length - index}</div>
                  <div className="text-sm font-mono mb-2">{flow.sourceIp}</div>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(flow.stages[flow.stages.length - 1].status)}
                    <span className="text-xs font-bold">{flow.finalAction}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Pipeline Visualization */}
          {selectedFlow && (
            <motion.div
              key={selectedFlow.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="relative"
            >
              <div className="mb-4 p-4 rounded-lg bg-black/40 border border-cyber-blue/30">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Source:</span>
                    <span className="ml-2 font-mono text-cyber-blue">{selectedFlow.sourceIp}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Destination:</span>
                    <span className="ml-2 font-mono text-cyber-blue">{selectedFlow.destinationIp}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Timestamp:</span>
                    <span className="ml-2 font-mono text-xs">{formatTime(selectedFlow.timestamp)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Final Action:</span>
                    <span className={`ml-2 font-bold ${getStatusColor(selectedFlow.stages[selectedFlow.stages.length - 1].status)}`}>
                      {selectedFlow.finalAction}
                    </span>
                  </div>
                </div>
              </div>

              {/* Horizontal Pipeline */}
              <div className="relative overflow-x-auto pb-4">
                <div className="flex items-center gap-4 min-w-max">
                  <AnimatePresence>
                    {selectedFlow.stages.map((stage: any, index: number) => (
                      <motion.div
                        key={stage.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                        className="flex items-center gap-4"
                      >
                        {/* Stage Card */}
                        <div
                          className={`w-64 p-4 rounded-lg border-2 transition-all hover:scale-105 ${getStatusColor(stage.status)}`}
                        >
                          <div className="flex items-center gap-2 mb-3">
                            {getStatusIcon(stage.status)}
                            <h4 className="font-bold text-sm">{stage.name}</h4>
                          </div>
                          
                          <div className="space-y-2 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Score:</span>
                              <span className="font-bold">{(stage.score * 100).toFixed(1)}%</span>
                            </div>
                            <div>
                              <div className="text-muted-foreground mb-1">Decision:</div>
                              <div className="font-semibold text-xs">{stage.decision}</div>
                            </div>
                            <div className="text-muted-foreground font-mono">
                              {formatTime(stage.timestamp)}
                            </div>
                            {Object.keys(stage.metadata).length > 0 && (
                              <details className="mt-2">
                                <summary className="cursor-pointer text-muted-foreground hover:text-white">
                                  Metadata
                                </summary>
                                <div className="mt-2 p-2 rounded bg-black/40 text-xs">
                                  {Object.entries(stage.metadata).map(([key, value]) => (
                                    <div key={key} className="flex justify-between">
                                      <span className="text-muted-foreground">{key}:</span>
                                      <span className="font-mono">{String(value)}</span>
                                    </div>
                                  ))}
                                </div>
                              </details>
                            )}
                          </div>
                        </div>

                        {/* Arrow */}
                        {index < selectedFlow.stages.length - 1 && (
                          <motion.div
                            className="relative flex items-center"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5, delay: index * 0.1 + 0.3 }}
                          >
                            <motion.div
                              animate={{
                                x: [0, 20, 0],
                                opacity: [0.5, 1, 0.5],
                              }}
                              transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: "easeInOut",
                              }}
                              className="absolute"
                            >
                              <ArrowRight className={`w-8 h-8 ${getStatusColor(stage.status).split(' ')[1]}`} />
                            </motion.div>
                            <ArrowRight className="w-8 h-8 opacity-20" />
                            <div className="absolute -bottom-6 left-0 right-0 text-center text-xs text-muted-foreground">
                              {getActionLabel(stage.action)}
                            </div>
                          </motion.div>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
