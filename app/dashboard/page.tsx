'use client';

import { motion } from 'framer-motion';
import OverviewCards from '@/components/dashboard/OverviewCards';
import ThreatChart from '@/components/dashboard/ThreatChart';
import ZeroDayPanel from '@/components/dashboard/ZeroDayPanel';
import SystemHealth from '@/components/dashboard/SystemHealth';

export default function DashboardOverviewPage() {
  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <OverviewCards />

      {/* Threat Chart */}
      <div>
        <ThreatChart />
      </div>

      {/* Zero-Day Detection */}
      <div>
        <ZeroDayPanel />
      </div>

      {/* System Health & Performance */}
      <div>
        <SystemHealth />
      </div>
    </div>
  );
}
