'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getFLClients, getFLRounds } from '@/lib/api';
import { Network, TrendingUp, TrendingDown } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function FederatedLearningCycle() {
  const [clients, setClients] = useState<any[]>([]);
  const [rounds, setRounds] = useState<any[]>([]);
  const [currentRound, setCurrentRound] = useState(1);

  useEffect(() => {
    setClients(getFLClients());
    setRounds(getFLRounds(15));
    
    const interval = setInterval(() => {
      setClients(getFLClients());
      setRounds(prev => {
        const newRound = getFLRounds(1);
        return [...prev.slice(1), ...newRound];
      });
      setCurrentRound(prev => prev + 1);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'training': return 'text-cyber-blue bg-cyber-blue/20 border-cyber-blue/50';
      case 'aggregating': return 'text-cyber-purple bg-cyber-purple/20 border-cyber-purple/50';
      case 'updating': return 'text-cyber-green bg-cyber-green/20 border-cyber-green/50';
      case 'idle': return 'text-gray-500 bg-gray-500/20 border-gray-500/50';
      default: return 'text-gray-500 bg-gray-500/20 border-gray-500/50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'training': return '🧠';
      case 'aggregating': return '🔄';
      case 'updating': return '⬆️';
      case 'idle': return '⏸️';
      default: return '●';
    }
  };

  const formatTime = (timestamp: string) => {
    const now = Date.now();
    const time = new Date(timestamp).getTime();
    const diff = Math.floor((now - time) / 1000);
    
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  };

  // Calculate circular positions for clients
  const getClientPosition = (index: number, total: number, radius: number) => {
    const angle = (index / total) * 2 * Math.PI - Math.PI / 2;
    return {
      x: 50 + radius * Math.cos(angle),
      y: 50 + radius * Math.sin(angle),
    };
  };

  const latestRound = rounds[rounds.length - 1];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="glass-panel cyber-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-cyber-green">
            <Network className="w-5 h-5" />
            Federated Learning Cycle Visualization
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Circular FL Diagram */}
            <div>
              <h3 className="text-sm font-semibold mb-4">Distributed Training Network</h3>
              <div className="relative aspect-square max-w-md mx-auto">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  {/* Center - Global Model */}
                  <motion.g
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r="12"
                      fill="url(#globalGradient)"
                      stroke="#00f3ff"
                      strokeWidth="0.5"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="12"
                      fill="none"
                      stroke="#00f3ff"
                      strokeWidth="0.3"
                      opacity="0.5"
                    >
                      <animate
                        attributeName="r"
                        from="12"
                        to="18"
                        dur="2s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        from="0.5"
                        to="0"
                        dur="2s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    <text
                      x="50"
                      y="50"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="3"
                      fill="#00f3ff"
                      fontWeight="bold"
                    >
                      GLOBAL
                    </text>
                    <text
                      x="50"
                      y="54"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="2.5"
                      fill="#00f3ff"
                    >
                      MODEL
                    </text>
                  </motion.g>

                  {/* Client Nodes */}
                  {clients.map((client, index) => {
                    const pos = getClientPosition(index, clients.length, 35);
                    const isActive = client.status !== 'idle';
                    
                    return (
                      <motion.g
                        key={client.id}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                      >
                        {/* Connection Line */}
                        <motion.line
                          x1="50"
                          y1="50"
                          x2={pos.x}
                          y2={pos.y}
                          stroke={isActive ? '#b026ff' : '#475569'}
                          strokeWidth="0.2"
                          opacity={isActive ? 0.6 : 0.3}
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 1, delay: index * 0.1 }}
                        />

                        {/* Animated data flow */}
                        {isActive && (
                          // Use a plain SVG circle with <animateMotion> to avoid passing
                          // non-standard props (like offsetDistance) to React DOM elements.
                          <circle r="0.8" fill="#b026ff">
                            <animateMotion
                              dur="2s"
                              repeatCount="indefinite"
                              path={`M 50 50 L ${pos.x} ${pos.y}`}
                            />
                          </circle>
                        )}

                        {/* Client Node */}
                        <circle
                          cx={pos.x}
                          cy={pos.y}
                          r="6"
                          fill={isActive ? '#b026ff' : '#334155'}
                          stroke={isActive ? '#b026ff' : '#475569'}
                          strokeWidth="0.3"
                          opacity={isActive ? 0.9 : 0.5}
                        />
                        
                        {/* Pulse effect for active nodes */}
                        {isActive && (
                          <circle
                            cx={pos.x}
                            cy={pos.y}
                            r="6"
                            fill="none"
                            stroke="#b026ff"
                            strokeWidth="0.3"
                          >
                            <animate
                              attributeName="r"
                              from="6"
                              to="10"
                              dur="1.5s"
                              repeatCount="indefinite"
                            />
                            <animate
                              attributeName="opacity"
                              from="0.8"
                              to="0"
                              dur="1.5s"
                              repeatCount="indefinite"
                            />
                          </circle>
                        )}

                        {/* Client Label */}
                        <text
                          x={pos.x}
                          y={pos.y + 9}
                          textAnchor="middle"
                          fontSize="2"
                          fill="#94a3b8"
                        >
                          {client.location}
                        </text>
                      </motion.g>
                    );
                  })}

                  {/* Gradients */}
                  <defs>
                    <radialGradient id="globalGradient">
                      <stop offset="0%" stopColor="#00f3ff" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.3" />
                    </radialGradient>
                  </defs>
                </svg>
              </div>

              {/* Status Legend */}
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                {['training', 'aggregating', 'updating', 'idle'].map(status => (
                  <div key={status} className={`flex items-center gap-2 px-2 py-1 rounded ${getStatusColor(status)}`}>
                    <span>{getStatusIcon(status)}</span>
                    <span className="capitalize">{status}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Client Status List */}
            <div>
              <h3 className="text-sm font-semibold mb-4">Client Status</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto custom-scrollbar">
                {clients.map((client, index) => (
                  <motion.div
                    key={client.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className={`p-3 rounded-lg border ${getStatusColor(client.status)}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="font-semibold">{client.name}</div>
                        <div className="text-xs text-muted-foreground">{client.location}</div>
                      </div>
                      <span className="text-xs px-2 py-1 rounded bg-black/40 font-bold flex items-center gap-1">
                        {getStatusIcon(client.status)} {client.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-muted-foreground">Accuracy:</span>
                        <span className="ml-1 font-bold">{(client.accuracy * 100).toFixed(2)}%</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Updated:</span>
                        <span className="ml-1">{formatTime(client.lastUpdate)}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* FL Metrics Charts */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Accuracy & Loss Chart */}
            <div>
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyber-green" />
                Global Model Performance
              </h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={rounds}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 243, 255, 0.1)" />
                  <XAxis
                    dataKey="round"
                    stroke="#64748b"
                    tick={{ fill: '#64748b', fontSize: 11 }}
                    label={{ value: 'Round', position: 'insideBottom', offset: -5, fill: '#64748b' }}
                  />
                  <YAxis
                    yAxisId="left"
                    domain={[0, 1]}
                    stroke="#64748b"
                    tick={{ fill: '#64748b' }}
                    label={{ value: 'Accuracy', angle: -90, position: 'insideLeft', fill: '#64748b' }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[0, 1]}
                    stroke="#64748b"
                    tick={{ fill: '#64748b' }}
                    label={{ value: 'Loss', angle: 90, position: 'insideRight', fill: '#64748b' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      border: '1px solid rgba(0, 243, 255, 0.3)',
                      borderRadius: '8px',
                    }}
                    formatter={(value: any, name: string) => {
                      if (name === 'globalAccuracy') return [(value * 100).toFixed(2) + '%', 'Accuracy'];
                      if (name === 'globalLoss') return [value.toFixed(4), 'Loss'];
                      return [value, name];
                    }}
                  />
                  <Legend />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="globalAccuracy"
                    stroke="#00ff88"
                    strokeWidth={2}
                    dot={{ fill: '#00ff88', r: 3 }}
                    name="globalAccuracy"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="globalLoss"
                    stroke="#ff0080"
                    strokeWidth={2}
                    dot={{ fill: '#ff0080', r: 3 }}
                    name="globalLoss"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Current Metrics */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold mb-4">Current Round Metrics</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-black/40 border border-cyber-blue/30 text-center">
                  <div className="text-xs text-muted-foreground mb-1">Round</div>
                  <div className="text-3xl font-bold text-cyber-blue">{latestRound?.round || currentRound}</div>
                </div>
                <div className="p-4 rounded-lg bg-black/40 border border-cyber-green/30 text-center">
                  <div className="text-xs text-muted-foreground mb-1">Participants</div>
                  <div className="text-3xl font-bold text-cyber-green">{latestRound?.participants || clients.length}</div>
                </div>
                <div className="p-4 rounded-lg bg-black/40 border border-cyber-green/30 text-center">
                  <div className="text-xs text-muted-foreground mb-1 flex items-center justify-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    Global Accuracy
                  </div>
                  <div className="text-3xl font-bold text-cyber-green">
                    {latestRound ? (latestRound.globalAccuracy * 100).toFixed(2) : '0.00'}%
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-black/40 border border-cyber-pink/30 text-center">
                  <div className="text-xs text-muted-foreground mb-1 flex items-center justify-center gap-1">
                    <TrendingDown className="w-3 h-3" />
                    Global Loss
                  </div>
                  <div className="text-3xl font-bold text-cyber-pink">
                    {latestRound ? latestRound.globalLoss.toFixed(4) : '0.0000'}
                  </div>
                </div>
              </div>

              {/* Privacy & Security Info */}
              <div className="p-4 rounded-lg bg-gradient-to-r from-cyber-purple/20 to-transparent border border-cyber-purple/50">
                <div className="text-sm font-semibold mb-2 text-cyber-purple">🔒 Privacy Features</div>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <div>✓ Differential Privacy enabled</div>
                  <div>✓ Secure aggregation protocol</div>
                  <div>✓ Local model encryption</div>
                  <div>✓ Zero raw data sharing</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
