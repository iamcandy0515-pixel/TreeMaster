"use client";

import React from 'react';
import { usePathname } from 'next/navigation';
import { AdminSidebar } from './AdminSidebar';

export function AdminLayoutWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isLoginPage = pathname === "/admin/login";

    if (isLoginPage) {
        return <>{children}</>;
    }

    return (
        <div className="flex min-h-screen bg-slate-50">
            {/* Dedicated Sidebar for Desktop Admin */}
            <AdminSidebar />
            
            <div className="flex-1 flex flex-col">
                <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
                    <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest">Management Console</h2>
                    <div className="flex items-center gap-4">
                        <span className="text-xs text-slate-400">Build v1.0.4-modular</span>
                    </div>
                </header>
                
                <main className="flex-1 p-8 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
