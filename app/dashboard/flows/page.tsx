import FlowTable from '@/components/dashboard/FlowTable';

export default function FlowsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-[1800px] mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-cyber-green mb-2">Flow Analysis</h1>
            <p className="text-muted-foreground">
              Real-time monitoring of all network flows through the AI-NGFW pipeline
            </p>
          </div>
        </div>
        
        <FlowTable />
      </div>
    </div>
  );
}
