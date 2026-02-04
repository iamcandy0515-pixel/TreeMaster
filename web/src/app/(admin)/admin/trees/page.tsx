"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from "@/lib/utils";
import { Input } from '@/components/ui/input';
import { TreeListItem } from '@/components/admin/tree-list-item';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Search, Plus, Filter } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { TreeService } from '@/lib/tree-service';
import { Tree } from '@/types/db';

export default function AdminTreesPage() {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [trees, setTrees] = useState<Tree[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const ITEMS_PER_PAGE = 10;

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

  const filteredTrees = trees.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">수목 데이터 관리</h1>
            <p className="text-sm text-slate-500">전체 수목 목록을 조회하고 상세 정보를 수정합니다.</p>
        </div>
        <Button 
            onClick={() => router.push('/admin/editor')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 px-6 rounded-xl h-12 shadow-lg shadow-emerald-600/20"
        >
            <Plus className="size-5" /> 새 수목 추가
        </Button>
      </div>

      <div className="bg-white p-4 rounded-3xl border border-slate-100 flex flex-wrap gap-4 items-center justify-between shadow-sm">
          <div className="flex flex-1 gap-3 min-w-[300px]">
              <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                  <Input 
                        placeholder="수목명 또는 학명으로 검색..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-11 h-12 bg-slate-50 border-transparent focus:bg-white focus:border-emerald-500 rounded-2xl transition-all"
                  />
              </div>
              <div className="w-[160px]">
                    <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || 'all')}>
                        <SelectTrigger className="h-12 rounded-2xl bg-slate-50 border-transparent text-slate-600 font-bold">
                            <SelectValue placeholder="상태 필터" />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-slate-100 rounded-2xl shadow-xl">
                            <SelectItem value="all">전체 상태</SelectItem>
                            <SelectItem value="published">게시됨</SelectItem>
                            <SelectItem value="draft">임시저장</SelectItem>
                            <SelectItem value="archived">삭제됨</SelectItem>
                        </SelectContent>
                    </Select>
              </div>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-2xl">
              <span className="text-xs font-bold text-slate-400 px-3">{currentPage} / {Math.max(1, totalPages)} 페이지</span>
              <Button 
                 variant="ghost"
                 disabled={currentPage === 1}
                 onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                 className="size-9 p-0 rounded-xl hover:bg-white"
              >
                 <ChevronLeft className="size-4" />
              </Button>
              <Button 
                 variant="ghost"
                 disabled={currentPage >= totalPages}
                 onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                 className="size-9 p-0 rounded-xl hover:bg-white"
              >
                 <ChevronRight className="size-4" />
              </Button>
          </div>
      </div>

      <div className="bg-white border border-slate-100 rounded-[2rem] shadow-sm overflow-hidden min-h-[500px]">
          {loading ? (
              <div className="flex flex-col items-center justify-center h-80 gap-3 text-slate-400">
                  <div className="size-10 rounded-full border-4 border-slate-100 border-t-emerald-500 animate-spin" />
                  <p className="font-bold">데이터를 불러오고 있습니다...</p>
              </div>
          ) : filteredTrees.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-80 gap-4 text-slate-400 opacity-60">
                  <div className="size-20 bg-slate-50 rounded-[2rem] flex items-center justify-center">
                    <Search className="size-10" />
                  </div>
                  <p className="font-bold text-lg text-slate-300">검색된 수목이 없습니다.</p>
              </div>
          ) : (
              <div className="flex flex-col divide-y divide-slate-50">
                  {paginatedTrees.map((tree) => (
                      <TreeListItem
                          key={tree.id}
                          id={tree.id}
                          name={tree.name}
                          sciName={tree.scientific_name || ''}
                          status={tree.status}
                          updatedAt={new Date(tree.updated_at).toLocaleDateString()}
                          imageUrl={tree.main_image_url || undefined}
                          isSelected={selectedIds.has(tree.id)}
                          onSelect={(checked) => handleSelect(tree.id, checked)}
                          onClick={() => router.push(`/admin/editor?id=${tree.id}`)}
                      />
                  ))}
              </div>
          )}
      </div>
    </div>
  );
}
