'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Shield, Sparkles, LayoutDashboard, ScrollText, Target, Brain, HelpCircle, Network } from 'lucide-react';
import { motion } from 'framer-motion';

const navItems = [
  { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Logs', href: '/dashboard/logs', icon: ScrollText },
  { name: 'MITRE ATT&CK', href: '/dashboard/mitre-analysis', icon: Target },
  { name: 'RL Engine', href: '/dashboard/rl-engine', icon: Brain },
  { name: 'Honeypot', href: '/dashboard/honeypot-analysis', icon: HelpCircle },
  { name: 'Federated Learning', href: '/dashboard/federated-learning', icon: Network },
];

export default function DashboardNav() {
  const pathname = usePathname();

  return (
    <div className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-lg border-b border-cyber-blue/30">
      <div className="max-w-[1920px] mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo & Title */}
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <div className="relative">
              <Shield className="w-10 h-10 text-cyber-blue transition-transform group-hover:scale-110" />
              <Sparkles className="w-4 h-4 text-cyber-pink absolute -top-1 -right-1 animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-cyber-blue via-cyber-purple to-cyber-pink bg-clip-text text-transparent">
                AI-NGFW
              </h1>
              <p className="text-[10px] text-muted-foreground">Next-Gen Firewall</p>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="flex items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || 
                              (item.href !== '/dashboard' && pathname.startsWith(item.href));
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`
                    relative px-4 py-2 rounded-lg transition-all duration-200
                    flex items-center gap-2 text-sm font-medium
                    ${isActive 
                      ? 'bg-cyber-blue/20 text-cyber-blue' 
                      : 'text-muted-foreground hover:text-white hover:bg-white/5'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 border-2 border-cyber-blue/50 rounded-lg"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* System Status */}
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-[10px] text-muted-foreground">System Status</div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" />
                <span className="text-xs font-bold text-cyber-green">OPERATIONAL</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="h-[2px] bg-gradient-to-r from-transparent via-cyber-blue to-transparent" />
    </div>
  );
}
