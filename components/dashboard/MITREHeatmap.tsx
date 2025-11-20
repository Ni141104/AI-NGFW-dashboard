'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MITRETechnique } from '@/types';
import { getMITREStats } from '@/lib/api';
import { Flame } from 'lucide-react';

export default function MITREHeatmap() {
  const [techniques, setTechniques] = useState<MITRETechnique[]>([]);

  useEffect(() => {
    setTechniques(getMITREStats());
    
    const interval = setInterval(() => {
      setTechniques(getMITREStats());
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const getSeverityColor = (severity: number) => {
    if (severity > 0.8) return 'bg-red-500/80 cyber-glow-red';
    if (severity > 0.6) return 'bg-orange-500/80';
    if (severity > 0.4) return 'bg-yellow-500/80';
    if (severity > 0.2) return 'bg-blue-500/80';
    return 'bg-gray-500/80';
  };

  const getSeverityIntensity = (severity: number) => {
    return Math.floor(severity * 100);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
    >
      <Card className="glass-panel cyber-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-cyber-pink">
            <Flame className="w-5 h-5" />
            MITRE ATT&CK Technique Mapping
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 min-w-max pb-2">
              {techniques.map((tech, index) => (
                <motion.div
                  key={tech.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="group"
                >
                  <div
                    className={`${getSeverityColor(tech.severity)} rounded-lg p-4 transition-all duration-300 hover:scale-105 cursor-pointer relative overflow-hidden`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative z-10">
                      <div className="text-xs font-mono text-white/80 mb-1">{tech.id}</div>
                      <div className="text-lg font-bold text-white mb-1">{tech.count}</div>
                      <div className="text-xs text-white/70 truncate mb-2">{tech.tactic}</div>
                      <div className="flex items-center gap-1">
                        <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-white/80 rounded-full transition-all duration-500"
                            style={{ width: `${getSeverityIntensity(tech.severity)}%` }}
                          />
                        </div>
                        <span className="text-xs text-white/70">{getSeverityIntensity(tech.severity)}%</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground truncate px-1">
                    {tech.name}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          <div className="mt-6 flex items-center justify-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-gray-500/80" />
              <span className="text-xs text-muted-foreground">Low (0-20%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-blue-500/80" />
              <span className="text-xs text-muted-foreground">Medium (20-40%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-yellow-500/80" />
              <span className="text-xs text-muted-foreground">Elevated (40-60%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-orange-500/80" />
              <span className="text-xs text-muted-foreground">High (60-80%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-red-500/80" />
              <span className="text-xs text-muted-foreground">Critical (80-100%)</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
