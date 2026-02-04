"use client";

import React from 'react';
import { LayoutDashboard, Trees, ArrowLeftRight, Settings, MonitorPlay } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type NavItem = 'dashboard' | 'trees' | 'analytics' | 'settings';

interface AdminBottomNavProps {
  activeTab?: NavItem;
  onTabChange?: (tab: NavItem) => void;
}

export function AdminBottomNav({ activeTab = 'dashboard', onTabChange }: AdminBottomNavProps) {
  const pathname = usePathname();
  const navItems = [
    { id: 'dashboard', label: '대시보드', icon: LayoutDashboard, href: '/admin' },
    { id: 'trees', label: '수목관리', icon: Trees, href: '/admin/trees' },
    { id: 'analytics', label: '혼동 수목', icon: ArrowLeftRight, href: '/admin/confusion' },
    { id: 'settings', label: '설정', icon: Settings, href: '/admin/settings' },
    { id: 'user-mode', label: '사용자 화면', icon: MonitorPlay, href: '/' },
  ] as const;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#020402]/95 backdrop-blur-xl border-t border-white/5 pb-8 pt-2">
      <div className="flex justify-around items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.id === 'trees' && pathname === '/admin');
          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 transition-colors w-16",
                isActive ? "text-[#c4f20d]" : "text-white/40 hover:text-white/70"
              )}
            >
              <item.icon className={cn("size-6", isActive && "fill-current/20")} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
