'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getRLStateData, getRLActions, getRLRewards } from '@/lib/api';
import { Brain, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Cell } from 'recharts';

export default function RLDecisionVisualizer() {
  const [stateData, setStateData] = useState<any>(null);
  const [actions, setActions] = useState<any[]>([]);
  const [rewards, setRewards] = useState<any[]>([]);

  useEffect(() => {
    setStateData(getRLStateData());
    setActions(getRLActions());
    setRewards(getRLRewards(20));
    
    const interval = setInterval(() => {
      setStateData(getRLStateData());
      setActions(getRLActions());
      setRewards(prev => {
        const newRewards = getRLRewards(1);
        return [...prev.slice(1), ...newRewards];
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const getNormalizedValue = (value: number) => {
    return Math.min(Math.max(value * 100, 0), 100);
  };

  const getHeatmapColor = (value: number) => {
    const normalized = value;
    if (normalized > 0.8) return '#ef4444';
    if (normalized > 0.6) return '#f97316';
    if (normalized > 0.4) return '#eab308';
    if (normalized > 0.2) return '#00f3ff';
    return '#6b7280';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="glass-panel cyber-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-cyber-purple">
            <Brain className="w-5 h-5" />
            Reinforcement Learning Decision Visualizer
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* A. RL State-Value Heatmap */}
            <div>
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-cyber-purple animate-pulse" />
                State-Value Heatmap
              </h3>
              {stateData && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-3"
                >
                  {Object.entries(stateData).map(([key, value]: [string, any], index) => (
                    <motion.div
                      key={key}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="space-y-2"
                    >
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                        <span className="font-bold" style={{ color: getHeatmapColor(value) }}>
                          {(value * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="relative h-8 bg-black/40 rounded-lg overflow-hidden border border-cyber-blue/20">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${getNormalizedValue(value)}%` }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                          className="absolute inset-y-0 left-0 rounded-lg"
                          style={{
                            background: `linear-gradient(90deg, ${getHeatmapColor(value)}40, ${getHeatmapColor(value)})`,
                            boxShadow: `0 0 10px ${getHeatmapColor(value)}80`,
                          }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-xs font-bold text-white drop-shadow-lg">
                            {(value * 100).toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>

            {/* B. Action Probability Graph */}
            <div>
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" />
                Action Probability Distribution
              </h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={actions} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 243, 255, 0.1)" />
                  <XAxis type="number" domain={[0, 1]} stroke="#64748b" tick={{ fill: '#64748b' }} />
                  <YAxis type="category" dataKey="name" width={150} stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      border: '1px solid rgba(0, 243, 255, 0.3)',
                      borderRadius: '8px',
                    }}
                    formatter={(value: any) => (value * 100).toFixed(1) + '%'}
                  />
                  <Bar dataKey="probability" radius={[0, 8, 8, 0]}>
                    {actions.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* C. Reward Evolution Timeline */}
          <div className="mt-6">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyber-blue" />
              Reward Evolution Timeline
            </h3>
            
            {/* Formula Display */}
            <div className="mb-4 p-4 rounded-lg bg-black/40 border border-cyber-blue/30">
              <div className="text-xs text-muted-foreground mb-2">Reward Formula:</div>
              <div className="font-mono text-sm text-cyber-blue">
                <span className="text-cyber-green">R</span> = 
                <span className="text-yellow-500"> α</span>·(Detection Accuracy) − 
                <span className="text-orange-500"> β</span>·(False Negatives) + 
                <span className="text-cyber-purple"> γ</span>·(Honeypot Intelligence)
              </div>
            </div>

            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={rewards}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 243, 255, 0.1)" />
                <XAxis 
                  dataKey="timestamp" 
                  tickFormatter={formatTime}
                  stroke="#64748b"
                  tick={{ fill: '#64748b', fontSize: 11 }}
                />
                <YAxis 
                  domain={[0, 1]}
                  stroke="#64748b"
                  tick={{ fill: '#64748b' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    border: '1px solid rgba(0, 243, 255, 0.3)',
                    borderRadius: '8px',
                  }}
                  labelFormatter={(label) => formatTime(label)}
                  formatter={(value: any, name: string) => {
                    if (name === 'value') return [value.toFixed(3), 'Reward'];
                    if (name === 'detectionAccuracy') return [(value * 100).toFixed(1) + '%', 'Detection Accuracy'];
                    if (name === 'falseNegatives') return [value, 'False Negatives'];
                    if (name === 'honeypotGain') return [value.toFixed(3), 'Honeypot Gain'];
                    return [value, name];
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#00f3ff"
                  strokeWidth={3}
                  dot={{ fill: '#00f3ff', r: 4 }}
                  name="value"
                />
                <Line
                  type="monotone"
                  dataKey="detectionAccuracy"
                  stroke="#00ff88"
                  strokeWidth={2}
                  dot={false}
                  strokeDasharray="5 5"
                  name="detectionAccuracy"
                />
                <Line
                  type="monotone"
                  dataKey="honeypotGain"
                  stroke="#b026ff"
                  strokeWidth={2}
                  dot={false}
                  strokeDasharray="5 5"
                  name="honeypotGain"
                />
              </LineChart>
            </ResponsiveContainer>

            {/* Stats Summary */}
            <div className="mt-4 grid grid-cols-4 gap-4">
              <div className="p-3 rounded-lg bg-black/40 border border-cyber-blue/20 text-center">
                <div className="text-xs text-muted-foreground mb-1">Avg Reward</div>
                <div className="text-2xl font-bold text-cyber-blue">
                  {rewards.length > 0 ? (rewards.reduce((acc, r) => acc + r.value, 0) / rewards.length).toFixed(3) : '0.000'}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-black/40 border border-cyber-green/20 text-center">
                <div className="text-xs text-muted-foreground mb-1">Avg Accuracy</div>
                <div className="text-2xl font-bold text-cyber-green">
                  {rewards.length > 0 ? ((rewards.reduce((acc, r) => acc + r.detectionAccuracy, 0) / rewards.length) * 100).toFixed(1) : '0.0'}%
                </div>
              </div>
              <div className="p-3 rounded-lg bg-black/40 border border-orange-500/20 text-center">
                <div className="text-xs text-muted-foreground mb-1">Total False Neg</div>
                <div className="text-2xl font-bold text-orange-500">
                  {rewards.length > 0 ? rewards.reduce((acc, r) => acc + r.falseNegatives, 0) : 0}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-black/40 border border-cyber-purple/20 text-center">
                <div className="text-xs text-muted-foreground mb-1">Avg HP Gain</div>
                <div className="text-2xl font-bold text-cyber-purple">
                  {rewards.length > 0 ? (rewards.reduce((acc, r) => acc + r.honeypotGain, 0) / rewards.length).toFixed(3) : '0.000'}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
