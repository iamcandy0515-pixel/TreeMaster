"use client";

import React, { useState } from 'react';
import { AdminHeader } from '@/components/admin/admin-header';
import { AdminBottomNav } from '@/components/admin/admin-bottom-nav';
import { SearchInput } from '@/components/ui/search-input';
import { TreeListItem } from '@/components/admin/tree-list-item';
import { Button } from '@/components/ui/button';
import { Plus, Filter, ChevronDown, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Mock Data
const MOCK_TREES = [
  { id: 1, name: '금강소나무', sciName: 'Pinus densiflora', status: 'published', date: '2024.05.12', img: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=100&q=80' },
  { id: 2, name: '공작단풍', sciName: 'Acer palmatum', status: 'draft', date: '2024.05.10', img: 'https://images.unsplash.com/photo-1517409476719-755dabc563ce?auto=format&fit=crop&w=100&q=80' },
  { id: 3, name: '느티나무 (A-02)', sciName: 'Zelkova serrata', status: 'published', date: '2024.05.08', img: 'https://images.unsplash.com/photo-1596326088283-793548e64c05?auto=format&fit=crop&w=100&q=80' },
  { id: 4, name: '왕벚나무', sciName: 'Prunus yedoensis', status: 'published', date: '2024.05.01', img: 'https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=100&q=80' },
] as const;

import { TreeService } from '@/lib/tree-service';
import { Tree } from '@/types/db';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'trees' | 'analytics' | 'settings'>('trees');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [trees, setTrees] = useState<Tree[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const ITEMS_PER_PAGE = 5;

  const STATUS_LABELS: { [key: string]: string } = {
    all: '전체',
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
      const data = await TreeService.getAllTrees();
      setTrees(data);
    } catch (error) {
      console.error('Failed to load trees', error);
      // Fallback for demo if DB is empty or connection fails
      // setTrees(MOCK_TREES); 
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

  // Pagination Logic
  const totalPages = Math.ceil(filteredTrees.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedTrees = filteredTrees.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  // Reset to page 1 when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  return (
    <div className="min-h-screen bg-[#020402] text-white font-display pb-24">
      <AdminHeader />

      <main className="px-4">
        {/* Search & Filter Controls */}
        <div className="space-y-3 pt-2 pb-1">
          <div className="flex gap-2 items-center">
             <div className="flex-1">
               <SearchInput 
                    placeholder="수목 검색..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
               />
             </div>
             <Button variant="outline" size="icon" className="size-12 rounded-xl bg-white/5 border-white/10 hover:bg-white/10">
                <Filter className="size-5 text-white" />
             </Button>
          </div>
          
          <div className="flex items-center justify-between pb-1">
             {/* Status Filter Container */}
             <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-white">상태</span>
                <div className="w-[110px]">
                    <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || 'all')}>
                    <SelectTrigger className="h-9 rounded-xl bg-white/5 border-white/10 text-white text-xs font-medium">
                        <SelectValue placeholder="상태 선택">
                            {STATUS_LABELS[statusFilter]}
                        </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="bg-[#12140a] border-[#2a2d1a] text-white">
                        <SelectItem value="all">{STATUS_LABELS['all']}</SelectItem>
                        <SelectItem value="published">{STATUS_LABELS['published']}</SelectItem>
                        <SelectItem value="draft">{STATUS_LABELS['draft']}</SelectItem>
                        <SelectItem value="archived">{STATUS_LABELS['archived']}</SelectItem>
                    </SelectContent>
                    </Select>
                </div>
             </div>

             <button 
                onClick={() => window.location.href='/admin/editor'}
                className="flex items-center gap-2 px-4 py-2 text-[#c4f20d] hover:text-[#b0d90b] transition-colors cursor-pointer"
             >
                <span className="text-sm font-bold">+ 새 수목 추가</span>
             </button>
          </div>
        </div>


        {/* List Header */}
        <div className="flex items-center justify-between pt-1 pb-2">
           <div className="flex items-center gap-3">
              <h3 className="text-white text-sm font-bold">수목 관리 목록</h3>
              <div className="px-2 py-0.5 rounded-md bg-[#c4f20d]/10 border border-[#c4f20d]/20">
                 <span className="text-[#c4f20d] text-[10px] font-black uppercase tracking-tighter">총 {filteredTrees.length}개</span>
              </div>
              
           </div>
           
           {/* Pagination Controls in Header */}
           <div className="flex items-center gap-2">
              <button 
                 disabled={currentPage === 1}
                 onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                 className="flex size-8 items-center justify-center rounded-lg bg-white/5 text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-20 transition-all border border-white/5"
              >
                 <ChevronLeft className="size-4" />
              </button>
              <span className="text-white/40 text-[10px] font-bold w-12 text-center uppercase tracking-widest">
                 {currentPage} / {Math.max(1, totalPages)}
              </span>
              <button 
                 disabled={currentPage >= totalPages}
                 onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                 className="flex size-8 items-center justify-center rounded-lg bg-white/5 text-white hover:bg-white/10 disabled:opacity-20 transition-all border border-white/5"
              >
                 <ChevronRight className="size-4" />
              </button>
           </div>
        </div>

        {/* Data List (Table) */}
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-sm mb-8 min-h-[200px]">
            {loading ? (
                <div className="flex items-center justify-center h-48 text-white/40">
                    로딩 중...
                </div>
            ) : filteredTrees.length === 0 ? (
                <div className="flex items-center justify-center h-48 text-white/40">
                    검색 결과가 없습니다.
                </div>
            ) : (
                paginatedTrees.map((tree) => (
                    <TreeListItem
                        key={tree.id}
                        id={tree.id}
                        name={tree.name}
                        sciName={tree.scientific_name || ''}
                        status={tree.status}
                        updatedAt={new Date(tree.created_at).toLocaleDateString()}
                        imageUrl={tree.main_image_url || undefined}
                        isSelected={selectedIds.has(tree.id)}
                        onSelect={(checked) => handleSelect(tree.id, checked)}
                        onClick={() => window.location.href = `/admin/editor?id=${tree.id}`}
                    />
                ))
            )}
        </div>


      </main>

      <AdminBottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
