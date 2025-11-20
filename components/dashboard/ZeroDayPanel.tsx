'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ZeroDayDetection } from '@/types';
import { getZeroDayDetections } from '@/lib/api';
import { AlertOctagon, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function ZeroDayPanel() {
  const [detections, setDetections] = useState<ZeroDayDetection[]>([]);

  useEffect(() => {
    setDetections(getZeroDayDetections(10));
    
    const interval = setInterval(() => {
      setDetections(getZeroDayDetections(10));
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'text-red-500 bg-red-500/10';
      case 'high':
        return 'text-orange-500 bg-orange-500/10';
      case 'medium':
        return 'text-yellow-500 bg-yellow-500/10';
      case 'low':
        return 'text-blue-500 bg-blue-500/10';
      default:
        return 'text-gray-500 bg-gray-500/10';
    }
  };

  const getSeverityBarColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return '#ef4444';
      case 'high':
        return '#f97316';
      case 'medium':
        return '#eab308';
      case 'low':
        return '#3b82f6';
      default:
        return '#6b7280';
    }
  };

  const chartData = detections.slice(0, 6).map(d => ({
    ip: d.sourceIp.split('.').slice(0, 2).join('.') + '...',
    entropy: d.entropyScore,
    xgboost: d.xgboostConfidence,
    severity: d.severity,
  }));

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
      transition={{ duration: 0.5, delay: 0.6 }}
    >
      <Card className="glass-panel cyber-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-500">
            <AlertOctagon className="w-5 h-5" />
            Zero-Day Attack Detection
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Anomaly Score Heatmap</span>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 243, 255, 0.1)" />
                <XAxis 
                  dataKey="ip" 
                  stroke="#64748b"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />
                <YAxis 
                  stroke="#64748b"
                  tick={{ fill: '#64748b' }}
                  domain={[0, 1]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    border: '1px solid rgba(0, 243, 255, 0.3)',
                    borderRadius: '8px',
                    backdropFilter: 'blur(10px)',
                  }}
                  formatter={(value: any) => (value * 100).toFixed(1) + '%'}
                />
                <Bar dataKey="entropy" fill="#00f3ff" name="Entropy Score">
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getSeverityBarColor(entry.severity)} />
                  ))}
                </Bar>
                <Bar dataKey="xgboost" fill="#b026ff" name="XGBoost Confidence" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-cyber-blue/30">
                  <TableHead>Time</TableHead>
                  <TableHead>Source IP</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead>Protocol</TableHead>
                  <TableHead>Entropy</TableHead>
                  <TableHead>IF Score</TableHead>
                  <TableHead>XGBoost</TableHead>
                  <TableHead>Severity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {detections.map((detection, index) => (
                  <motion.tr
                    key={detection.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="border-cyber-blue/20 hover:bg-cyber-blue/5 transition-colors"
                  >
                    <TableCell className="font-mono text-xs">
                      {formatTime(detection.timestamp)}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {detection.sourceIp}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {detection.destinationIp}
                    </TableCell>
                    <TableCell>
                      <span className="px-2 py-1 rounded text-xs bg-cyber-blue/20 text-cyber-blue">
                        {detection.protocol}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono">
                      {(detection.entropyScore * 100).toFixed(1)}%
                    </TableCell>
                    <TableCell className="font-mono">
                      {detection.isolationForestScore.toFixed(3)}
                    </TableCell>
                    <TableCell className="font-mono">
                      {(detection.xgboostConfidence * 100).toFixed(1)}%
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${getSeverityColor(detection.severity)}`}>
                        {detection.severity}
                      </span>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
