"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
    LayoutDashboard, 
    Trees, 
    Users, 
    Settings, 
    RefreshCcw, 
    AlertTriangle,
    LogOut,
    ChevronLeft,
    ChevronRight,
    Search,
    Globe,
    MonitorPlay
} from 'lucide-react';
import { cn } from '@/lib/utils';

const MENU_ITEMS = [
    { label: '대시보드', href: '/admin', icon: LayoutDashboard },
    { label: '수목 관리', href: '/admin/trees', icon: Trees },
    { label: '이미지 수집 센터', href: '/admin/sourcing', icon: Globe },
    { label: '사용자 통계', href: '/admin/users', icon: Users },
    { label: '혼동하기 쉬운 수목', href: '/admin/confusion', icon: AlertTriangle },
    { label: '데이터 동기화', href: '/admin/sync', icon: RefreshCcw },
    { label: '시스템 설정', href: '/admin/settings', icon: Settings },
    { label: '사용자 화면', href: '/', icon: MonitorPlay },
];

export function AdminSidebar() {
    const pathname = usePathname();
    const [isCollapsed, setIsCollapsed] = React.useState(false);

    return (
        <aside className={cn(
            "h-screen bg-white border-r border-slate-200 transition-all duration-300 flex flex-col sticky top-0",
            isCollapsed ? "w-20" : "w-64"
        )}>
            {/* Header */}
            <div className="h-16 flex items-center px-6 border-b border-slate-100 gap-3 overflow-hidden">
                <div className="size-8 bg-emerald-600 rounded-lg flex items-center justify-center shrink-0">
                    <Trees className="text-white size-5" />
                </div>
                {!isCollapsed && (
                    <span className="font-bold text-slate-800 text-lg whitespace-nowrap">Tree Master <span className="text-xs text-emerald-600 font-normal">Admin</span></span>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                <div className="mb-4">
                    {!isCollapsed && <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-2">Main Menu</p>}
                    <div className="space-y-1">
                        {MENU_ITEMS.map((item) => (
                            <Link 
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group",
                                    pathname === item.href 
                                        ? "bg-emerald-50 text-emerald-700" 
                                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                                )}
                            >
                                <item.icon className={cn(
                                    "size-5 shrink-0",
                                    pathname === item.href ? "text-emerald-600" : "text-slate-400 group-hover:text-slate-600"
                                )} />
                                {!isCollapsed && <span className="text-sm font-medium">{item.label}</span>}
                            </Link>
                        ))}
                    </div>
                </div>
            </nav>

            {/* Footer / User Profile */}
            <div className="p-4 border-t border-slate-100">
                <button 
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-slate-50 text-slate-400 mb-4"
                    title={isCollapsed ? "펼치기" : "접기"}
                >
                    {isCollapsed ? <ChevronRight className="size-5" /> : <ChevronLeft className="size-5" />}
                </button>
                
                <div className={cn(
                    "flex items-center gap-3 p-2 rounded-xl bg-slate-50 h-14",
                    isCollapsed ? "justify-center" : "px-3"
                )}>
                    <div className="size-8 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                        <Users className="size-4 text-slate-500" />
                    </div>
                    {!isCollapsed && (
                        <div className="flex-1 min-w-0 overflow-hidden">
                            <p className="text-xs font-bold text-slate-800 truncate">관리자</p>
                            <p className="text-[10px] text-slate-500 truncate">admin@treemaster.io</p>
                        </div>
                    )}
                    {!isCollapsed && (
                        <button className="text-slate-400 hover:text-red-500 transition-colors">
                            <LogOut className="size-4" />
                        </button>
                    )}
                </div>
            </div>
        </aside>
    );
}
