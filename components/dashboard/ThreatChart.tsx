'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ThreatDataPoint } from '@/types';
import { getThreatTimeline } from '@/lib/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function ThreatChart() {
  const [data, setData] = useState<ThreatDataPoint[]>([]);

  useEffect(() => {
    setData(getThreatTimeline());
    
    const interval = setInterval(() => {
      setData(getThreatTimeline());
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <Card className="glass-panel cyber-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-cyber-blue">
            <div className="w-2 h-2 rounded-full bg-cyber-blue animate-pulse" />
            Real-Time Threat Detection
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 243, 255, 0.1)" />
              <XAxis 
                dataKey="timestamp" 
                tickFormatter={formatTime}
                stroke="#64748b"
                tick={{ fill: '#64748b' }}
              />
              <YAxis 
                stroke="#64748b"
                tick={{ fill: '#64748b' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(15, 23, 42, 0.9)',
                  border: '1px solid rgba(0, 243, 255, 0.3)',
                  borderRadius: '8px',
                  backdropFilter: 'blur(10px)',
                }}
                labelStyle={{ color: '#00f3ff' }}
              />
              <Legend 
                wrapperStyle={{ color: '#94a3b8' }}
              />
              <Line
                type="monotone"
                dataKey="normal"
                stroke="#00ff88"
                strokeWidth={2}
                dot={false}
                name="Normal Traffic"
                animationDuration={1000}
              />
              <Line
                type="monotone"
                dataKey="suspicious"
                stroke="#fbbf24"
                strokeWidth={2}
                dot={false}
                name="Suspicious Traffic"
                animationDuration={1000}
              />
              <Line
                type="monotone"
                dataKey="malicious"
                stroke="#ff0080"
                strokeWidth={2}
                dot={false}
                name="Malicious Traffic"
                animationDuration={1000}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </motion.div>
  );
}
