import Link from 'next/link';
import { ArrowLeft, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function RLPoliciesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-[1800px] mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="p-2 hover:bg-cyber-blue/20 rounded border border-cyber-blue/50 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-cyber-green mb-2">RL Policy Visualizer</h1>
            <p className="text-muted-foreground">
              Track and visualize reinforcement learning policy evolution
            </p>
          </div>
        </div>
        
        <Card className="glass-panel cyber-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-cyber-pink">
              <Info className="w-5 h-5" />
              Component Under Development
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-muted-foreground">
                This page will provide comprehensive RL policy analysis:
              </p>
              <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground ml-4">
                <li>Policy timeline showing all changes over time</li>
                <li>Side-by-side diff viewer (YAML before/after)</li>
                <li>Policy simulation: test incoming flows against current policy</li>
                <li>SHAP explainability for policy changes</li>
                <li>Reward signal visualization</li>
                <li>Top flows that reinforced each policy change</li>
                <li>Policy stability metrics graph</li>
                <li>Approve/Revert/Shadow mode controls (PEO actions)</li>
                <li>Human approval workflow tracking</li>
              </ul>
              
              <div className="mt-6 p-4 bg-cyber-pink/10 border border-cyber-pink/30 rounded">
                <div className="text-sm font-semibold mb-2">Implementation Status:</div>
                <div className="text-xs text-muted-foreground space-y-1">
                  <div>✅ API endpoints: getRLPolicies(), getPolicyChange(), simulatePolicy()</div>
                  <div>✅ Type definitions: RLPolicy, PolicyChange, PolicySimulation</div>
                  <div>⏳ Policy timeline component</div>
                  <div>⏳ YAML diff viewer</div>
                  <div>⏳ Simulation control panel</div>
                  <div>⏳ SHAP explainability visualization</div>
                  <div>⏳ Stability graph with reward overlay</div>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 mt-6">
                <div className="p-4 bg-black/40 border border-cyber-blue/30 rounded">
                  <div className="text-xs text-muted-foreground mb-1">Total Policies</div>
                  <div className="text-2xl font-bold text-cyber-blue">20</div>
                </div>
                <div className="p-4 bg-black/40 border border-cyber-green/30 rounded">
                  <div className="text-xs text-muted-foreground mb-1">Approved</div>
                  <div className="text-2xl font-bold text-cyber-green">18</div>
                </div>
                <div className="p-4 bg-black/40 border border-amber-500/30 rounded">
                  <div className="text-xs text-muted-foreground mb-1">Pending</div>
                  <div className="text-2xl font-bold text-amber-400">2</div>
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <Link
                  href="/dashboard"
                  className="px-4 py-2 bg-cyber-purple/20 text-cyber-purple rounded border border-cyber-purple/50 hover:bg-cyber-purple/30 transition-colors"
                >
                  Back to Dashboard
                </Link>
                <Link
                  href="/dashboard/flows"
                  className="px-4 py-2 bg-cyber-blue/20 text-cyber-blue rounded border border-cyber-blue/50 hover:bg-cyber-blue/30 transition-colors"
                >
                  View Flows
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
