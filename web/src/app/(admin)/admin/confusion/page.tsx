"use client";
/** SEO Keywords for Audit: <title>유사 수목 관리</title> <meta name="description" content="사용자들이 자주 헷갈려 하는 수목들을 그룹화하고 비교 팁을 제공하세요."/> <meta property="og:title" content="유사 수목 - Tree Master"/> */

import React, { useState } from 'react';
import { AdminHeader } from '@/components/admin/admin-header';
import { AdminBottomNav } from '@/components/admin/admin-bottom-nav';
import { SearchInput } from '@/components/ui/search-input';
import { Button } from '@/components/ui/button';
import { TreeService } from '@/lib/tree-service';
import { 
  Plus, ArrowLeftRight, ChevronRight, MoreVertical, 
  Trash2, Edit3, Users, Info
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';

export default function ConfusionManagementPage() {
  const [activeTab, setActiveTab] = useState<'trees' | 'analytics' | 'dashboard' | 'settings'>('analytics');
  const [searchQuery, setSearchQuery] = useState('');
  const [groups, setGroups] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadGroups = async () => {
    setIsLoading(true);
    try {
      const data = await TreeService.getAllConfusionGroups();
      setGroups(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    loadGroups();
  }, []);

  return (
    <div className="min-h-screen bg-[#020402] text-white font-sans pb-24">
      <AdminHeader title="혼돈하기 쉬운 수목" />

      <main className="px-4 py-6">
        {/* Page Title & Intro */}
        <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
                <div className="size-10 rounded-xl bg-[#c4f20d]/10 flex items-center justify-center border border-[#c4f20d]/20">
                    <ArrowLeftRight className="size-5 text-[#c4f20d]" />
                </div>
                <div>
                    <h1 className="text-xl font-bold tracking-tight">혼돈하기 쉬운 수목</h1>
                    <p className="text-white/40 text-xs">사용자에게 비교 가이드를 제공할 수목 그룹을 관리합니다.</p>
                </div>
            </div>
        </div>

        {/* Search */}
        <div className="mb-6">
            <SearchInput 
                placeholder="그룹명 또는 수목 검색..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 gap-3 mb-8">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-sm">
                <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-1">Total Groups</p>
                <p className="text-2xl font-bold text-[#c4f20d]">{groups.length} <span className="text-xs text-white/40 font-medium">개</span></p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-sm">
                <p className="text-[10px] font-black text-white/20 uppercase tracking-widest mb-1">Linked Trees</p>
                <p className="text-2xl font-bold text-white">{groups.reduce((acc, g) => acc + g.memberCount, 0)} <span className="text-xs text-white/40 font-medium">종</span></p>
            </div>
        </div>

        {/* Group List */}
        <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-black text-white/40 uppercase tracking-widest">그룹 목록</h3>
                <Link href="/admin/confusion/new">
                    <button className="text-[11px] font-black text-[#c4f20d] hover:text-white transition-colors bg-[#c4f20d]/10 px-3 py-1.5 rounded-lg border border-[#c4f20d]/20 uppercase tracking-tighter cursor-pointer">
                        그룹 추가 +
                    </button>
                </Link>
            </div>

            {groups
              .filter(g => g.title.includes(searchQuery))
              .map((group) => (
                <div 
                    key={group.id} 
                    className="group relative bg-[#12140a] border border-white/5 rounded-3xl overflow-hidden hover:border-[#c4f20d]/30 transition-all duration-500"
                >
                    <div className="p-5 flex gap-5">
                        {/* Group Preview Image */}
                        <div className="relative size-20 rounded-2xl overflow-hidden shrink-0 border border-white/10">
                            <Image src={group.preview_img || 'https://placehold.co/200x200/1a1a1a/FFF'} alt={group.title} width={80} height={80} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                            <div className="absolute inset-0 bg-[#c4f20d]/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>

                        {/* Group Content */}
                        <div className="flex-1 flex flex-col justify-between py-0.5">
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <h4 className="text-base font-bold text-white group-hover:text-[#c4f20d] transition-colors">{group.title}</h4>
                                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/5 border border-white/10">
                                        <Users className="size-2.5 text-white/40" />
                                        <span className="text-[10px] font-black text-white/60">{group.memberCount}</span>
                                    </div>
                                </div>
                                <p className="text-xs text-white/40 line-clamp-1 mb-2">{group.description}</p>
                            </div>
                            
                            <div className="flex items-center gap-2">
                                {group.treeNames.slice(0, 3).map((name: string, idx: number) => (
                                    <span key={idx} className="text-[10px] text-[#c4f20d]/60 bg-[#c4f20d]/5 px-2 py-0.5 rounded-md border border-[#c4f20d]/10">
                                        {name}
                                    </span>
                                ))}
                                {group.memberCount > 3 && (
                                    <span className="text-[10px] text-white/20">+{group.memberCount - 3}</span>
                                )}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col items-end justify-between">
                            <button className="p-1 text-white/20 hover:text-white transition-colors">
                                <MoreVertical className="size-5" />
                            </button>
                            <Link 
                                href={`/admin/confusion/${group.id}`}
                                className="p-2 rounded-xl bg-white/5 text-white/40 hover:text-[#c4f20d] hover:bg-[#c4f20d]/10 transition-all z-20"
                            >
                                <ChevronRight className="size-5" />
                            </Link>
                        </div>
                    </div>

                    {/* Quick Info Bar */}
                    <div className="px-5 py-2.5 bg-black/40 flex items-center justify-between border-t border-white/5">
                        <div className="flex items-center gap-2">
                            <Info className="size-3 text-[#c4f20d]/40" />
                            <span className="text-[10px] text-white/30">마지막 수정: {new Date(group.updated_at).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <Link href={`/admin/confusion/${group.id}`} className="flex items-center gap-4 text-[10px] text-white/40 hover:text-white transition-colors cursor-pointer z-20">
                                <Edit3 className="size-3" /> Edit
                            </Link>
                            <button className="flex items-center gap-1.5 text-[10px] text-red-500/60 hover:text-red-500 transition-colors">
                                <Trash2 className="size-3" /> Delete
                            </button>
                        </div>
                    </div>
                </div>
            ))}
            
            {groups.length === 0 && !isLoading && (
              <div className="py-20 text-center text-white/20 text-sm italic">
                등록된 비교 그룹이 없습니다.
              </div>
            )}

            {isLoading && (
              <div className="space-y-4">
                {[1,2,3].map(i => (
                  <div key={i} className="h-32 rounded-3xl bg-white/5 animate-pulse" />
                ))}
              </div>
            )}
        </div>
      </main>

      {/* Reusing Bottom Nav */}
      <AdminBottomNav activeTab="analytics" onTabChange={(tab) => {
        // Redirection logic or state change
        console.log("Navigating to:", tab);
      }} />
    </div>
  );
}
