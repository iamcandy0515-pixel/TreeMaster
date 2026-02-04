"use client";

import React, { useState } from 'react';
import { cn } from "@/lib/utils";
import { Input } from '@/components/ui/input';
import { TreeListItem } from '@/components/admin/tree-list-item';
import { Button } from '@/components/ui/button';
import { 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  Plus, 
  Trees, 
  CheckCircle2, 
  Users, 
  LayoutDashboard,
  MonitorPlay 
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";


import { TreeService } from '@/lib/tree-service';
import { Tree } from '@/types/db';
import { useRouter } from 'next/navigation';

export default function AdminPage() {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [trees, setTrees] = useState<Tree[]>([]);
  const [stats, setStats] = useState({ total: 0, published: 0, draft: 0, archived: 0 });
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const ITEMS_PER_PAGE = 8;

  const STATUS_LABELS: { [key: string]: string } = {
    all: '전체 상태',
    published: '게시됨',
    draft: '임시저장',
    archived: '삭제됨'
  };

  React.useEffect(() => {
    loadTrees();
  }, []);

  const loadTrees = async () => {
    try {
      setLoading(true);
      const [allTrees, treeStats] = await Promise.all([
          TreeService.getAllTrees(),
          TreeService.getTreeStats()
      ]);
      setTrees(allTrees);
      setStats(treeStats);
    } catch (error) {
      console.error('Failed to load dashboard data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (id: string, checked: boolean) => {
    const next = new Set(selectedIds);
    if (checked) next.add(id);
    else next.delete(id);
    setSelectedIds(next);
  };

  const [searchQuery, setSearchQuery] = useState('');

  const filteredTrees = trees.filter(t => {
    const matchesSearch = t.name.includes(searchQuery) || 
      (t.scientific_name && t.scientific_name.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredTrees.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedTrees = filteredTrees.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold text-slate-800 tracking-tight">관리 대시보드</h1>
            <p className="text-sm text-slate-500">Tree Master 시스템의 실시간 현황을 확인하세요.</p>
        </div>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
              { label: '전체 수목', value: stats.total, color: 'text-blue-600', bg: 'bg-blue-50', icon: Trees },
              { label: '게시 중', value: stats.published, color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle2 },
              { label: '임시저장', value: stats.draft, color: 'text-amber-600', bg: 'bg-amber-50', icon: Search },
              { label: '활성 사용자', value: '124', color: 'text-slate-600', bg: 'bg-slate-100', icon: Filter },
          ].map((stat, i) => (
              <div key={i} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col gap-4 group hover:shadow-lg transition-all">
                  <div className={cn("size-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors", stat.bg)}>
                      <stat.icon className={cn("size-6", stat.color)} />
                  </div>
                  <div>
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                      <p className="text-3xl font-black text-slate-800 tracking-tight">{stat.value}</p>
                  </div>
              </div>
          ))}
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Quick Shortcuts */}
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
             <h3 className="text-lg font-bold text-slate-800 mb-6">바로가기</h3>
             <div className="grid grid-cols-2 gap-4">
                 <button onClick={() => router.push('/admin/trees')} className="p-4 rounded-2xl bg-slate-50 hover:bg-emerald-50 text-left group transition-all">
                    <div className="size-10 bg-white rounded-xl flex items-center justify-center mb-3 shadow-sm group-hover:text-emerald-600">
                        <Trees className="size-5" />
                    </div>
                    <p className="text-sm font-bold text-slate-700">수목 관리</p>
                    <p className="text-[10px] text-slate-400">전체 목록 및 편집</p>
                 </button>
                 <button onClick={() => router.push('/admin/sourcing')} className="p-4 rounded-2xl bg-slate-50 hover:bg-emerald-50 text-left group transition-all">
                    <div className="size-10 bg-white rounded-xl flex items-center justify-center mb-3 shadow-sm group-hover:text-emerald-600">
                        <Search className="size-5" />
                    </div>
                    <p className="text-sm font-bold text-slate-700">이미지 수집</p>
                    <p className="text-[10px] text-slate-400">웹 이미지 일괄 자동화</p>
                 </button>
                 <button onClick={() => router.push('/admin/users')} className="p-4 rounded-2xl bg-slate-50 hover:bg-emerald-50 text-left group transition-all">
                    <div className="size-10 bg-white rounded-xl flex items-center justify-center mb-3 shadow-sm group-hover:text-emerald-600">
                        <Users className="size-5" />
                    </div>
                    <p className="text-sm font-bold text-slate-700">사용자 관리</p>
                    <p className="text-[10px] text-slate-400">승인 및 학습 통계</p>
                 </button>
                 <button onClick={() => router.push('/admin/confusion')} className="p-4 rounded-2xl bg-slate-50 hover:bg-emerald-50 text-left group transition-all">
                    <div className="size-10 bg-white rounded-xl flex items-center justify-center mb-3 shadow-sm group-hover:text-emerald-600">
                        <Filter className="size-5" />
                    </div>
                    <p className="text-sm font-bold text-slate-700">혼동하기 쉬운 수목</p>
                    <p className="text-[10px] text-slate-400">유사종 비교 가이드</p>
                 </button>
             </div>
          </div>

          {/* System Status or Recent Updates (Placeholder for now) */}
          <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white flex flex-col justify-between overflow-hidden relative">
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <LayoutDashboard className="size-32" />
              </div>
              <div className="relative">
                <span className="text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-2 block">System Status</span>
                <h3 className="text-2xl font-bold mb-2">모든 시스템이<br />정상 작동 중입니다.</h3>
                <p className="text-white/40 text-sm">마지막 데이터 동기화: 1시간 전</p>
              </div>
              <div className="relative mt-8 pt-8 border-t border-white/10 flex items-center justify-between">
                <div>
                    <p className="text-[10px] text-white/40 font-bold uppercase mb-1">Database</p>
                    <p className="text-xs font-bold">Supabase Cloud</p>
                </div>
                <div>
                    <p className="text-[10px] text-white/40 font-bold uppercase mb-1">Cache</p>
                    <p className="text-xs font-bold text-emerald-400">Active</p>
                </div>
                <div className="flex gap-2">
                    <Button onClick={() => router.push('/')} variant="outline" className="border-emerald-500/50 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs h-10 rounded-xl gap-2">
                        <MonitorPlay className="size-3" /> 사용자 화면
                    </Button>
                    <Button variant="outline" className="border-white/20 hover:bg-white/10 text-white text-xs h-10 rounded-xl">
                        로그 확인
                    </Button>
                </div>
              </div>
          </div>
      </div>
    </div>
  );
}
