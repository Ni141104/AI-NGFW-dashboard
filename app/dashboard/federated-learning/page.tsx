'use client';

import FederatedLearningCycle from '@/components/dashboard/FederatedLearningCycle';

export default function FederatedLearningPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-cyber-green mb-2">Federated Learning</h2>
        <p className="text-sm text-muted-foreground">
          Distributed learning cycle with global model aggregation
        </p>
      </div>

      {/* Federated Learning Cycle */}
      <div>
        <FederatedLearningCycle />
      </div>
    </div>
  );
}
