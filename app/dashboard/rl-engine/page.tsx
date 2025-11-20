'use client';

import RLDecisionVisualizer from '@/components/dashboard/RLDecisionVisualizer';
import RLDecisionFeed from '@/components/dashboard/RLDecisionFeed';

export default function RLEnginePage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-cyber-blue mb-2">Reinforcement Learning Engine</h2>
        <p className="text-sm text-muted-foreground">
          Real-time RL decision making and policy visualization
        </p>
      </div>

      {/* RL Decision Visualizer */}
      <div>
        <RLDecisionVisualizer />
      </div>

      {/* RL Decision Feed */}
      <div>
        <RLDecisionFeed />
      </div>
    </div>
  );
}
