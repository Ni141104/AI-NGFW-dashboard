'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RLDecision } from '@/types';
import { getRLDecisions } from '@/lib/api';
import { Brain, Shield, AlertTriangle, Lock, MapPin } from 'lucide-react';

export default function RLDecisionFeed() {
  const [decisions, setDecisions] = useState<RLDecision[]>([]);

  useEffect(() => {
    setDecisions(getRLDecisions(15));
    
    const interval = setInterval(() => {
      setDecisions(prev => {
        const newDecisions = getRLDecisions(1);
        return [...newDecisions, ...prev].slice(0, 15);
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getDecisionIcon = (decision: string) => {
    switch (decision) {
      case 'allow':
        return <Shield className="w-4 h-4" />;
      case 'block':
        return <AlertTriangle className="w-4 h-4" />;
      case 'quarantine':
        return <Lock className="w-4 h-4" />;
      case 'redirect':
        return <MapPin className="w-4 h-4" />;
      default:
        return <Shield className="w-4 h-4" />;
    }
  };

  const getDecisionColor = (decision: string) => {
    switch (decision) {
      case 'allow':
        return 'text-cyber-green border-cyber-green/50 bg-cyber-green/10';
      case 'block':
        return 'text-cyber-pink border-cyber-pink/50 bg-cyber-pink/10';
      case 'quarantine':
        return 'text-yellow-500 border-yellow-500/50 bg-yellow-500/10';
      case 'redirect':
        return 'text-cyber-purple border-cyber-purple/50 bg-cyber-purple/10';
      default:
        return 'text-cyber-blue border-cyber-blue/50 bg-cyber-blue/10';
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
    >
      <Card className="glass-panel cyber-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-cyber-purple">
            <Brain className="w-5 h-5" />
            RL Engine Decision Feed
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            <AnimatePresence mode="popLayout">
              {decisions.map((decision) => (
                <motion.div
                  key={decision.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className={`${getDecisionColor(decision.decision)} rounded-lg p-4 border transition-all duration-300 hover:scale-[1.02]`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {getDecisionIcon(decision.decision)}
                      <span className="text-sm font-mono font-bold uppercase">
                        {decision.decision}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">
                      {formatTime(decision.timestamp)}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Source IP</div>
                      <div className="text-sm font-mono">{decision.sourceIp}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Destination IP</div>
                      <div className="text-sm font-mono">{decision.destinationIp}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Confidence</div>
                      <div className="text-sm font-bold">
                        {(decision.confidence * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Tier 1</div>
                      <div className="text-sm font-bold">
                        {(decision.tier1Score * 100).toFixed(0)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Tier 2</div>
                      <div className="text-sm font-bold">
                        {(decision.tier2Score * 100).toFixed(0)}%
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-1 rounded-full bg-black/20">
                      {decision.protocol}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {decision.reason}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
