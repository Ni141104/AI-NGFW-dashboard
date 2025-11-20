'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { SystemMetric } from '@/types';
import { getSystemHealth } from '@/lib/api';
import { Activity, Cpu, HardDrive, Clock, Zap, Server, Package } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

export default function SystemHealth() {
  const [metrics, setMetrics] = useState<SystemMetric[]>([]);

  useEffect(() => {
    setMetrics(getSystemHealth());
    
    const interval = setInterval(() => {
      setMetrics(getSystemHealth());
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal':
        return 'text-cyber-green';
      case 'warning':
        return 'text-yellow-500';
      case 'critical':
        return 'text-cyber-pink';
      default:
        return 'text-cyber-blue';
    }
  };

  const getProgressColor = (status: string) => {
    switch (status) {
      case 'normal':
        return 'bg-cyber-green';
      case 'warning':
        return 'bg-yellow-500';
      case 'critical':
        return 'bg-cyber-pink';
      default:
        return 'bg-cyber-blue';
    }
  };

  const getIcon = (name: string) => {
    if (name.includes('CPU')) return <Cpu className="w-5 h-5" />;
    if (name.includes('Memory')) return <HardDrive className="w-5 h-5" />;
    if (name.includes('Packet Processing')) return <Clock className="w-5 h-5" />;
    if (name.includes('RL')) return <Zap className="w-5 h-5" />;
    if (name.includes('Model')) return <Server className="w-5 h-5" />;
    if (name.includes('Queue')) return <Package className="w-5 h-5" />;
    return <Activity className="w-5 h-5" />;
  };

  const normalizeValue = (metric: SystemMetric): number => {
    if (metric.unit === '%') {
      return metric.value;
    } else if (metric.unit === 'ms') {
      return Math.min((metric.value / 10) * 100, 100);
    } else if (metric.unit === 'packets') {
      return Math.min((metric.value / 10000) * 100, 100);
    }
    return metric.value;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.9 }}
    >
      <Card className="glass-panel cyber-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-cyber-green">
            <Activity className="w-5 h-5" />
            System Health & Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {metrics.map((metric, index) => (
              <motion.div
                key={metric.name}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={getStatusColor(metric.status)}>
                      {getIcon(metric.name)}
                    </div>
                    <span className="text-sm font-medium">{metric.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-lg font-bold ${getStatusColor(metric.status)}`}>
                      {metric.value.toFixed(metric.unit === 'ms' ? 2 : 0)}
                    </span>
                    <span className="text-xs text-muted-foreground">{metric.unit}</span>
                  </div>
                </div>

                <div className="relative">
                  <Progress 
                    value={normalizeValue(metric)} 
                    className="h-3 bg-black/40"
                  />
                  <div 
                    className={`absolute inset-0 h-3 rounded-full ${getProgressColor(metric.status)} transition-all`}
                    style={{ width: `${normalizeValue(metric)}%`, opacity: 0.8 }}
                  />
                </div>

                <div className="h-16">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={metric.history.map((value, i) => ({ value, index: i }))}>
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke={metric.status === 'normal' ? '#00ff88' : metric.status === 'warning' ? '#eab308' : '#ff0080'}
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className={`px-2 py-1 rounded ${getProgressColor(metric.status)}/20 ${getStatusColor(metric.status)}`}>
                    {metric.status.toUpperCase()}
                  </span>
                  <span className="text-muted-foreground">
                    {metric.unit === '%' 
                      ? `${(100 - metric.value).toFixed(0)}% available`
                      : metric.unit === 'ms'
                      ? `${metric.value < 5 ? 'Optimal' : 'Acceptable'}`
                      : `${metric.value.toLocaleString()} in queue`
                    }
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-cyber-blue/20">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-cyber-green">99.8%</div>
                <div className="text-xs text-muted-foreground">Uptime</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-cyber-blue">2.3ms</div>
                <div className="text-xs text-muted-foreground">Avg Latency</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-cyber-purple">1.2M</div>
                <div className="text-xs text-muted-foreground">Packets/sec</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
