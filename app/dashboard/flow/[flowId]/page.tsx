'use client';

import { useEffect, useState } from 'react';
import FlowDetailTimeline from '@/components/dashboard/FlowDetailTimeline';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function FlowDetailPage({ params }: { params: Promise<{ flowId: string }> }) {
  const [flowId, setFlowId] = useState<string>('');

  useEffect(() => {
    params.then(({ flowId: id }) => {
      setFlowId(id);
    });
  }, [params]);

  if (!flowId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 border-2 border-cyber-blue border-t-transparent rounded-full animate-spin" />
          <span className="text-muted-foreground">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-[1800px] mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/flows"
            className="p-2 hover:bg-cyber-blue/20 rounded border border-cyber-blue/50 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-cyber-green mb-2">Flow Detail Timeline</h1>
            <p className="text-muted-foreground">End-to-end journey visualization for flow {flowId}</p>
          </div>
        </div>

        <FlowDetailTimeline flowId={flowId} />
      </div>
    </div>
  );
}
