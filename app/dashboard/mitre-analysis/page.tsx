'use client';

import MITREHeatmap from '@/components/dashboard/MITREHeatmap';
import MITREGraph from '@/components/dashboard/MITREGraph';

export default function MITREAnalysisPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-cyber-purple mb-2">MITRE ATT&CK Classification</h2>
        <p className="text-sm text-muted-foreground">
          Advanced threat classification using MITRE ATT&CK framework
        </p>
      </div>

      {/* MITRE Heatmap */}
      <div>
        <MITREHeatmap />
      </div>

      {/* MITRE Graph */}
      <div>
        <MITREGraph />
      </div>
    </div>
  );
}
