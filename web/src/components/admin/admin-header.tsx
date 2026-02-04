"use client";

import React from 'react';
import { 
  Menu, User, Trees, 
  RefreshCw, Settings, LogOut, ExternalLink,
  ChevronRight, ShieldCheck, BarChart, Split, ArrowLeftRight, X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  Sheet, 
  SheetTrigger, 
  SheetContent, 
  SheetHeader, 
  SheetTitle,
  SheetPanel,
  SheetFooter
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

interface AdminHeaderProps {
  onMenuClick?: () => void;
  title?: string;
}

export function AdminHeader({ onMenuClick, title = "Tree Master" }: AdminHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();

  const NAV_ITEMS = [
    { label: '수목 관리', href: '/admin', icon: Trees },
    { label: '사용자/입장 관리', href: '/admin/users', icon: User },
    { label: '혼돈하기 쉬운 수목', href: '/admin/confusion', icon: ArrowLeftRight },
    { label: '데이터 동기화', href: '/admin/sync', icon: RefreshCw },
    // { label: '산림청 API 연동', href: '/admin/settings', icon: Settings }, // Pending
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#020402]/80 backdrop-blur-md border-b border-white/5">
      <div className="flex items-center p-4 pb-2 justify-between h-16">
        <div className="flex w-12 shrink-0 items-center">
            <Sheet>
                <SheetTrigger className="p-2 rounded-xl hover:bg-white/5 transition-colors">
                    <Menu className="size-6 text-white" />
                </SheetTrigger>
                <SheetContent side="left" className="bg-[#020402] border-r border-white/10 p-0 flex flex-col w-[300px]">
                    <SheetHeader className="p-6 border-b border-white/5 bg-gradient-to-br from-[#c4f20d]/5 to-transparent relative overflow-hidden">
                        <div className="absolute top-0 right-0 size-24 bg-[#c4f20d]/10 blur-[50px] rounded-full -mr-12 -mt-12" />
                        <div className="flex items-center gap-3 relative z-10">
                            <div className="size-10 rounded-xl bg-[#c4f20d] flex items-center justify-center shadow-[0_0_20px_rgba(196,242,13,0.3)]">
                                <ShieldCheck className="size-6 text-black" />
                            </div>
                            <div>
                                <SheetTitle className="text-white text-lg font-bold">Admin Console</SheetTitle>
                                <p className="text-[#c4f20d] text-[10px] uppercase tracking-[0.2em] font-black">Management Hub</p>
                            </div>
                        </div>
                    </SheetHeader>

                    <SheetPanel className="flex-1 py-6 px-3">
                        <div className="space-y-1">
                            <p className="px-5 text-[9px] font-black text-white/20 uppercase tracking-[0.3em] mb-4">Core Management</p>
                            {NAV_ITEMS.map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            "flex items-center justify-between px-5 py-3.5 rounded-2xl transition-all group",
                                            isActive
                                                ? "bg-[#c4f20d]/10 text-[#c4f20d] border border-[#c4f20d]/20"
                                                : "text-white/40 hover:text-white hover:bg-white/5 border border-transparent"
                                        )}
                                    >
                                        <div className="flex items-center gap-3">
                                            <item.icon className={cn("size-5 transition-colors", isActive ? "text-[#c4f20d]" : "text-white/20 group-hover:text-white/40")} />
                                            <span className="text-sm font-bold tracking-tight">{item.label}</span>
                                        </div>
                                        <ChevronRight className={cn(
                                            "size-4 transition-all group-hover:translate-x-0.5",
                                            isActive ? "text-[#c4f20d]" : "text-white/5 opacity-0 group-hover:opacity-100"
                                        )} />
                                    </Link>
                                );
                            })}
                        </div>

                        <div className="mt-8 space-y-1">
                            <p className="px-5 text-[9px] font-black text-white/20 uppercase tracking-[0.3em] mb-4">External</p>
                            <Link 
                                href="/"
                                className="flex items-center justify-between px-5 py-3.5 rounded-2xl text-white/40 hover:text-white hover:bg-white/5 transition-all group border border-transparent"
                            >
                                <div className="flex items-center gap-3">
                                    <ExternalLink className="size-5 text-white/20 group-hover:text-white/40" />
                                    <span className="text-sm font-bold tracking-tight">사용자 모드 전환</span>
                                </div>
                                <ChevronRight className="size-4 text-white/5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5" />
                            </Link>
                        </div>
                    </SheetPanel>

                    <SheetFooter className="p-6 border-t border-white/5 bg-black/40 backdrop-blur-md">
                        <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                                     <User className="size-6 text-white/20" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs font-bold text-white">Administrator</span>
                                    <span className="text-[9px] text-white/20 font-medium tracking-tight">System Master</span>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" className="text-red-400 hover:text-red-50 hover:bg-red-500/20 rounded-xl transition-all">
                                <LogOut className="size-5" />
                            </Button>
                        </div>
                    </SheetFooter>
                </SheetContent>
            </Sheet>
        </div>
        
        <h2 className="text-white text-lg font-bold leading-tight tracking-tight flex-1 text-center">
          {title} <span className="text-[#c4f20d] text-xs align-top font-black ml-1 scale-90 inline-block opacity-80 uppercase">Admin</span>
        </h2>
        
        <div className="flex w-12 items-center justify-end">
          <Link
            href={pathname === '/admin' ? '/' : '/admin'}
            className="p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-all"
            title={pathname === '/admin' ? "관리자 종료 (사용자 앱으로)" : "수목관리 목록으로 돌아가기"}
          >
            <X className="size-6" />
          </Link>
        </div>
      </div>
    </header>
  );
}
