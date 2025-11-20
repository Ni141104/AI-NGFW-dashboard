'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getFlowTimeline, getFlowById } from '@/lib/api-advanced';
import type { FlowTimeline, FlowTimelineStage, Flow } from '@/types';
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Info,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
} from 'lucide-react';

interface FlowDetailTimelineProps {
  flowId: string;
}

export default function FlowDetailTimeline({ flowId }: FlowDetailTimelineProps) {
  const router = useRouter();
  const [timeline, setTimeline] = useState<FlowTimeline | null>(null);
  const [flow, setFlow] = useState<Flow | null>(null);
  const [expandedStage, setExpandedStage] = useState<string | null>(null);
  const [replayState, setReplayState] = useState<'stopped' | 'playing' | 'paused'>('stopped');
  const [currentStage, setCurrentStage] = useState(0);
  
  useEffect(() => {
    const timelineData = getFlowTimeline(flowId);
    const flowData = getFlowById(flowId);
    setTimeline(timelineData);
    setFlow(flowData || null);
  }, [flowId]);
  
  useEffect(() => {
    if (replayState === 'playing' && timeline) {
      const interval = setInterval(() => {
        setCurrentStage((prev) => {
          if (prev >= timeline.stages.length - 1) {
            setReplayState('stopped');
            return 0;
          }
          return prev + 1;
        });
      }, 1500);
      
      return () => clearInterval(interval);
    }
  }, [replayState, timeline]);
  
  const toggleReplay = () => {
    if (replayState === 'stopped') {
      setCurrentStage(0);
      setReplayState('playing');
    } else if (replayState === 'playing') {
      setReplayState('paused');
    } else {
      setReplayState('playing');
    }
  };
  
  const resetReplay = () => {
    setReplayState('stopped');
    setCurrentStage(0);
  };
  
  const stepForward = () => {
    if (timeline && currentStage < timeline.stages.length - 1) {
      setCurrentStage(currentStage + 1);
    }
  };
  
  const getStageIcon = (stageName: string) => {
    const icons: Record<string, React.ReactNode> = {
      capture: '📡',
      tier1: '🔍',
      tier2: '🧠',
      mitre: '🛡️',
      rl: '🤖',
      peo: '👮',
      cortex: '⚙️',
      honeypot: '🍯',
      feedback: '🔄',
      fl: '🌐',
    };
    return icons[stageName] || '•';
  };
  
  const getStageColor = (stageName: string) => {
    const colors: Record<string, string> = {
      capture: 'from-cyan-500 to-blue-500',
      tier1: 'from-blue-500 to-indigo-500',
      tier2: 'from-indigo-500 to-purple-500',
      mitre: 'from-red-500 to-pink-500',
      rl: 'from-purple-500 to-pink-500',
      peo: 'from-amber-500 to-orange-500',
      cortex: 'from-emerald-500 to-teal-500',
      honeypot: 'from-violet-500 to-purple-500',
      feedback: 'from-cyan-500 to-blue-500',
      fl: 'from-green-500 to-emerald-500',
    };
    return colors[stageName] || 'from-gray-500 to-gray-600';
  };
  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-cyber-green" />;
      case 'in_progress':
        return <Clock className="w-4 h-4 text-cyber-blue animate-pulse" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-400" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-400" />;
    }
  };
  
  if (!timeline || !flow) {
    return (
      <Card className="glass-panel cyber-border">
        <CardContent className="py-8">
          <div className="flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-cyber-blue border-t-transparent rounded-full animate-spin" />
            <span className="ml-3 text-muted-foreground">Loading flow timeline...</span>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <div className="space-y-6">
      {/* Flow Summary Header */}
      <Card className="glass-panel cyber-border">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-cyber-blue">Flow Journey:</span>
              <span className="font-mono text-cyber-green">{flowId}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={resetReplay}
                className="p-2 hover:bg-cyber-blue/20 rounded border border-cyber-blue/50 transition-colors"
                title="Reset"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={stepForward}
                disabled={currentStage >= timeline.stages.length - 1}
                className="p-2 hover:bg-cyber-blue/20 rounded border border-cyber-blue/50 transition-colors disabled:opacity-50"
                title="Step Forward"
              >
                <SkipForward className="w-4 h-4" />
              </button>
              <button
                onClick={toggleReplay}
                className="px-4 py-2 bg-gradient-to-r from-cyber-blue to-cyber-purple text-white rounded border border-cyber-blue/50 hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                {replayState === 'playing' ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Replay</span>
                  </>
                )}
              </button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-4 text-sm">
            <div>
              <div className="text-muted-foreground mb-1">Source</div>
              <div className="font-mono">{flow.srcIp}</div>
              <div className="text-xs text-muted-foreground">{flow.srcGeo}</div>
            </div>
            <div>
              <div className="text-muted-foreground mb-1">Destination</div>
              <div className="font-mono">{flow.dstIp}</div>
              <div className="text-xs text-muted-foreground">{flow.dstHostname}</div>
            </div>
            <div>
              <div className="text-muted-foreground mb-1">Protocol</div>
              <div className="font-semibold">{flow.protocol}</div>
              <div className="text-xs text-muted-foreground">
                {flow.srcPort} → {flow.dstPort}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground mb-1">Classification</div>
              <div className={`font-semibold ${
                flow.tier2.label === 'malicious' ? 'text-red-400' :
                flow.tier2.label === 'suspicious' ? 'text-amber-400' :
                'text-cyber-green'
              }`}>
                {flow.tier2.label.toUpperCase()}
              </div>
              <div className="text-xs text-muted-foreground">
                {(flow.tier2.confidence * 100).toFixed(1)}% confidence
              </div>
            </div>
            <div>
              <div className="text-muted-foreground mb-1">Final Action</div>
              <div className="font-semibold text-cyber-purple">
                {flow.peo.appliedAction.toUpperCase()}
              </div>
              <div className="text-xs text-muted-foreground">{flow.peo.decision}</div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Horizontal Timeline */}
      <Card className="glass-panel cyber-border overflow-hidden">
        <CardContent className="p-6">
          <div className="relative">
            {/* Horizontal scrollable container */}
            <div className="overflow-x-auto pb-4 custom-scrollbar">
              <div className="flex items-start gap-4 min-w-max">
                {timeline.stages.map((stage, index) => (
                  <div key={stage.id} className="flex items-start">
                    {/* Stage Card */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="relative"
                    >
                      <div
                        className={`
                          w-64 glass-panel cyber-border rounded-lg p-4 cursor-pointer
                          transition-all duration-300
                          ${expandedStage === stage.id ? 'ring-2 ring-cyber-blue' : ''}
                          ${replayState === 'playing' && index === currentStage ? 'ring-2 ring-cyber-green animate-pulse' : ''}
                          ${replayState === 'playing' && index < currentStage ? 'opacity-70' : ''}
                          ${replayState === 'playing' && index > currentStage ? 'opacity-40' : ''}
                        `}
                        onClick={() => setExpandedStage(expandedStage === stage.id ? null : stage.id)}
                      >
                        {/* Stage Header */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className={`
                              w-10 h-10 rounded-full bg-gradient-to-br ${getStageColor(stage.name)}
                              flex items-center justify-center text-xl
                            `}>
                              {getStageIcon(stage.name)}
                            </div>
                            <div>
                              <div className="font-semibold text-sm">{stage.label}</div>
                              <div className="text-xs text-muted-foreground">
                                {new Date(stage.timestamp).toLocaleTimeString()}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusIcon(stage.status)}
                            {expandedStage === stage.id ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                          </div>
                        </div>
                        
                        {/* Stage Summary */}
                        <div className="text-xs text-muted-foreground mb-3 line-clamp-2">
                          {stage.explanation}
                        </div>
                        
                        {/* Quick Stats */}
                        <div className="flex flex-wrap gap-2">
                          {stage.name === 'tier1' && stage.data.score !== undefined && (
                            <div className="px-2 py-1 bg-black/40 rounded text-xs">
                              Score: <span className="text-cyber-blue font-semibold">{stage.data.score.toFixed(3)}</span>
                            </div>
                          )}
                          {stage.name === 'tier2' && stage.data.confidence !== undefined && (
                            <div className="px-2 py-1 bg-black/40 rounded text-xs">
                              Conf: <span className="text-cyber-green font-semibold">{(stage.data.confidence * 100).toFixed(1)}%</span>
                            </div>
                          )}
                          {stage.name === 'mitre' && stage.data.count !== undefined && (
                            <div className="px-2 py-1 bg-black/40 rounded text-xs">
                              Techniques: <span className="text-red-400 font-semibold">{stage.data.count}</span>
                            </div>
                          )}
                          {stage.name === 'rl' && stage.data.action !== undefined && (
                            <div className="px-2 py-1 bg-black/40 rounded text-xs">
                              Action: <span className="text-cyber-purple font-semibold">{stage.data.action.toUpperCase()}</span>
                            </div>
                          )}
                        </div>
                        
                        {/* Links */}
                        {stage.links && stage.links.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-cyber-blue/20">
                            {stage.links.map((link, idx) => (
                              <button
                                key={idx}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  router.push(link.url);
                                }}
                                className="text-xs text-cyber-blue hover:underline flex items-center gap-1"
                              >
                                <ExternalLink className="w-3 h-3" />
                                {link.label}
                              </button>
                            ))}
                          </div>
                        )}
                        
                        {/* Expanded Details */}
                        <AnimatePresence>
                          {expandedStage === stage.id && stage.expandedDetails && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-4 pt-4 border-t border-cyber-blue/20"
                            >
                              <div className="text-xs space-y-2">
                                {/* SHAP Values */}
                                {stage.expandedDetails.shapSummary && (
                                  <div>
                                    <div className="font-semibold mb-2 text-cyber-blue">SHAP Feature Attribution</div>
                                    <div className="space-y-1">
                                      {Object.entries(stage.expandedDetails.shapSummary).map(([key, value]) => (
                                        <div key={key} className="flex items-center justify-between">
                                          <span className="text-muted-foreground">{key}</span>
                                          <span className={`font-mono ${(value as number) > 0 ? 'text-red-400' : 'text-cyber-green'}`}>
                                            {(value as number).toFixed(3)}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                
                                {/* Top Features */}
                                {stage.expandedDetails.topFeatures && Array.isArray(stage.expandedDetails.topFeatures) && (
                                  <div>
                                    <div className="font-semibold mb-2 text-cyber-blue">Top Contributing Features</div>
                                    <div className="space-y-1">
                                      {stage.expandedDetails.topFeatures.slice(0, 3).map((item: any) => (
                                        <div key={item.name || item[0]} className="flex items-center justify-between">
                                          <span className="text-muted-foreground">{item.name || item[0]}</span>
                                          <span className="font-mono text-cyber-green">
                                            {typeof item.contribution === 'number' 
                                              ? item.contribution.toFixed(3)
                                              : (item[1] as number).toFixed(3)}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                
                                {/* Action Distribution */}
                                {stage.expandedDetails.actionDistribution && (
                                  <div>
                                    <div className="font-semibold mb-2 text-cyber-blue">Action Probabilities</div>
                                    <div className="space-y-1">
                                      {stage.expandedDetails.actionDistribution.map((item: any) => (
                                        <div key={item.action} className="space-y-1">
                                          <div className="flex items-center justify-between text-xs">
                                            <span>{item.action}</span>
                                            <span className="font-semibold">{(item.probability * 100).toFixed(1)}%</span>
                                          </div>
                                          <div className="h-1 bg-black/40 rounded-full overflow-hidden">
                                            <div
                                              className="h-full bg-gradient-to-r from-cyber-blue to-cyber-purple"
                                              style={{ width: `${item.probability * 100}%` }}
                                            />
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                
                                {/* Logs */}
                                {stage.expandedDetails.logs && (
                                  <div>
                                    <div className="font-semibold mb-2 text-cyber-blue">Execution Logs</div>
                                    <div className="space-y-1 font-mono text-xs">
                                      {stage.expandedDetails.logs.map((log: string, idx: number) => (
                                        <div key={idx} className="text-muted-foreground">→ {log}</div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                    
                    {/* Animated Arrow */}
                    {index < timeline.stages.length - 1 && (
                      <div className="relative flex items-center h-32 w-16">
                        <motion.div
                          className="absolute left-1/2 transform -translate-x-1/2"
                          animate={{
                            x: replayState === 'playing' && index === currentStage ? [0, 20, 0] : 0,
                          }}
                          transition={{
                            duration: 1,
                            repeat: replayState === 'playing' && index === currentStage ? Infinity : 0,
                          }}
                        >
                          <svg width="40" height="20" viewBox="0 0 40 20" fill="none">
                            <path
                              d="M0 10 L30 10 L25 5 M30 10 L25 15"
                              stroke={
                                replayState === 'playing' && index === currentStage
                                  ? '#00ff88'
                                  : index < currentStage
                                  ? '#00f3ff'
                                  : '#475569'
                              }
                              strokeWidth="2"
                              strokeLinecap="round"
                            />
                          </svg>
                        </motion.div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Replay Progress */}
      {replayState !== 'stopped' && (
        <Card className="glass-panel cyber-border">
          <CardContent className="py-4">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-semibold">Replay Progress</div>
              <div className="text-sm text-muted-foreground">
                Stage {currentStage + 1} of {timeline.stages.length}
              </div>
            </div>
            <div className="h-2 bg-black/40 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-cyber-blue to-cyber-green"
                initial={{ width: 0 }}
                animate={{ width: `${((currentStage + 1) / timeline.stages.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
