'use client';

import FlowTable from '@/components/dashboard/FlowTable';

export default function LogsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-cyber-green mb-2">View All Logs</h2>
        <p className="text-sm text-muted-foreground">
          Complete flow monitoring with advanced filtering, search, and real-time updates
        </p>
      </div>
      
      <FlowTable />
    </div>
  );
}
