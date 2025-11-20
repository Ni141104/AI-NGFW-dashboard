'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Activity, 
  Shield, 
  Bug, 
  ShieldAlert, 
  Lock, 
  Radar,
  TrendingUp,
  TrendingDown 
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { TrafficStat } from '@/types';
import { getTrafficStats } from '@/lib/api';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

const iconMap: Record<string, any> = {
  Activity,
  Shield,
  Bug,
  ShieldAlert,
  Lock,
  Radar,
};

const AnimatedCounter = ({ value, duration = 1000 }: { value: number; duration?: number }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    const increment = end / (duration / 16);
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value, duration]);

  return <span>{count.toLocaleString()}</span>;
};

export default function OverviewCards() {
  const [stats, setStats] = useState<TrafficStat[]>([]);

  useEffect(() => {
    setStats(getTrafficStats());
    const interval = setInterval(() => {
      setStats(getTrafficStats());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'border-cyber-green text-cyber-green';
      case 'warning':
        return 'border-yellow-500 text-yellow-500';
      case 'danger':
        return 'border-cyber-pink text-cyber-pink';
      default:
        return 'border-cyber-blue text-cyber-blue';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      {stats.map((stat, index) => {
        const Icon = iconMap[stat.icon];
        const isPositive = stat.change >= 0;
        
        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <Card className={`glass-panel hover:cyber-glow transition-all duration-300 ${getStatusColor(stat.status)}`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className="w-5 h-5" />
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                    </div>
                    <div className="text-3xl font-bold mb-2">
                      <AnimatedCounter value={stat.value} />
                    </div>
                    <div className="flex items-center gap-2">
                      {isPositive ? (
                        <TrendingUp className="w-4 h-4 text-cyber-green" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-cyber-pink" />
                      )}
                      <span className={`text-sm ${isPositive ? 'text-cyber-green' : 'text-cyber-pink'}`}>
                        {Math.abs(stat.change).toFixed(1)}%
                      </span>
                      <span className="text-xs text-muted-foreground">vs last hour</span>
                    </div>
                  </div>
                  <div className="w-24 h-16">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={stat.sparklineData.map((value, i) => ({ value, index: i }))}>
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke={stat.status === 'success' ? '#00ff88' : stat.status === 'warning' ? '#fbbf24' : '#ff0080'}
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}
