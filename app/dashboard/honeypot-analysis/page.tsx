'use client';

import HoneypotExplorer from '@/components/dashboard/HoneypotExplorer';

export default function HoneypotAnalysisPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-cyber-pink mb-2">Honeypot Analysis</h2>
        <p className="text-sm text-muted-foreground">
          Interactive honeypot network and captured threat analysis
        </p>
      </div>

      {/* Honeypot Explorer */}
      <div>
        <HoneypotExplorer />
      </div>
    </div>
  );
}
