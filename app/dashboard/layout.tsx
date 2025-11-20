import DashboardNav from '@/components/dashboard/DashboardNav';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <DashboardNav />
      <main className="max-w-[1920px] mx-auto p-6 md:p-8 lg:p-10">
        {children}
      </main>
      {/* Footer */}
      <footer className="text-center text-xs text-muted-foreground py-6 border-t border-cyber-blue/20">
        <p>AI-Powered Next Generation Firewall • SIH 2025 Grand Finale</p>
        <p className="mt-1">Complete DPDK → Tier-1 → Tier-2 → RL → PEO → Cortex → Honeypot → FL Pipeline</p>
      </footer>
    </div>
  );
}
