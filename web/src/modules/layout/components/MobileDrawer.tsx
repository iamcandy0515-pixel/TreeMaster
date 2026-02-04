"use client";

import React, { useState, useCallback } from 'react';
import { cn } from "@/lib/utils";
import { Menu, School, Settings, BookOpen, User, LogOut, CheckCircle, Circle, Search, X, MessageSquare, ScanLine } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { TreeService } from '@/lib/tree-service';
import { UserService } from '@/lib/user-service';
import { UserInfo } from '@/modules/user'; 
import { DrawerTreeList as TreeList, TreeItem } from '@/modules/layout'; 

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onItemClick?: (id: string) => void;
  userInfo?: UserInfo | null;
}

export function MobileDrawer({ isOpen, onClose, onItemClick, userInfo }: DrawerProps) {
  const router = useRouter();
  const [items, setItems] = useState<TreeItem[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({ total: 0, attempted: 0, correct: 0, wrong: 0 });

  const fetchData = useCallback(async () => {
     try {
         const trees = await TreeService.getAllTrees();
         const studiedIds = new Set<string>();
         
         if (userInfo?.id) {
             // Fetch Detailed Stats
             const [userStats, collection] = await Promise.all([
                 UserService.getUserStats(userInfo.id),
                 UserService.getUserCollection(userInfo.id)
             ]);
             
             setStats(userStats);
             collection?.forEach((c: { tree_id: string }) => studiedIds.add(c.tree_id));
         }

         const mapped: TreeItem[] = trees.map(t => ({
             id: t.id,
             name: t.name,
             sciName: t.scientific_name || '',
             status: studiedIds.has(t.id) ? 'completed' : 'pending' 
         }));
         setItems(mapped);
     } catch(e) {
         console.error(e);
     }
  }, [userInfo?.id]);

  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      fetchData();
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen, fetchData]);

  if (!isOpen) return null;


  return (
    <div className="fixed inset-0 z-50 flex">
        <div 
            className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity" 
            onClick={onClose}
        />
        
        <div className="relative w-10/12 max-w-[320px] h-full bg-[#1E2210]/95 backdrop-blur-xl border-r border-white/10 flex flex-col shadow-2xl animate-in slide-in-from-left duration-300">
            
            <div className="flex items-center p-6 pb-2 justify-between">
                <div className="flex items-center gap-3">
                    <div className="size-8 bg-[#C4F20D] rounded-lg flex items-center justify-center">
                        <School className="text-black size-5" />
                    </div>
                    <h2 className="text-[#F0FDF4] text-xl font-bold tracking-tight font-display">트리 마스터</h2>
                </div>
                <button 
                    onClick={onClose}
                    className="text-white/60 hover:text-white transition-colors"
                >
                    <X className="size-6" />
                </button>
            </div>

            {/* User Statistics Overview */}
            <div className="px-6 pt-4 mb-4">
                <div className="grid grid-cols-4 gap-1.5 bg-white/5 p-2 rounded-2xl border border-white/10">
                    <div className="flex flex-col items-center py-2 rounded-xl bg-black/30">
                        <span className="text-[9px] text-white/40 uppercase font-bold">전체</span>
                        <span className="text-[#C4F20D] text-sm font-black">{stats.total}</span>
                    </div>
                    <div className="flex flex-col items-center py-2 rounded-xl bg-black/30">
                        <span className="text-[9px] text-white/40 uppercase font-bold">도전</span>
                        <span className="text-white text-sm font-black">{stats.attempted}</span>
                    </div>
                    <div className="flex flex-col items-center py-2 rounded-xl bg-[#00FF57]/10 border border-[#00FF57]/10">
                        <span className="text-[9px] text-[#00FF57]/60 uppercase font-bold">정답</span>
                        <span className="text-[#00FF57] text-sm font-black">{stats.correct}</span>
                    </div>
                    <div className="flex flex-col items-center py-2 rounded-xl bg-[#FF4B4B]/10 border border-[#FF4B4B]/10">
                        <span className="text-[9px] text-[#FF4B4B]/60 uppercase font-bold">오답</span>
                        <span className="text-[#FF4B4B] text-sm font-black">{stats.wrong}</span>
                    </div>
                </div>
            </div>

            <div className="px-6">
                <p className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-4">메뉴</p>
                <ul className="flex flex-col gap-2">
                    <li 
                        className="flex h-12 items-center gap-4 rounded-xl px-4 bg-[#C4F20D]/10 border border-[#C4F20D]/20 cursor-pointer"
                        onClick={() => {
                            router.push('/');
                            onClose();
                        }}
                    >
                        <div className="text-[#C4F20D] flex items-center justify-center">
                            <School className="size-6" />
                        </div>
                        <p className="text-[#C4F20D] text-base font-bold flex-1">학습 모드</p>
                    </li>
                    <li 
                        className="flex h-12 items-center gap-4 rounded-xl px-4 hover:bg-white/5 transition-colors group cursor-pointer"
                        onClick={() => {
                            router.push('/scan');
                            onClose();
                        }}
                    >
                        <div className="text-white/70 group-hover:text-white flex items-center justify-center">
                            <ScanLine className="size-6" />
                        </div>
                        <p className="text-white/70 group-hover:text-white text-base font-medium flex-1">스캔 모드</p>
                    </li>
                    <li 
                        className="flex h-12 items-center gap-4 rounded-xl px-4 hover:bg-white/5 transition-colors group cursor-pointer"
                        onClick={() => {
                            router.push('/compare');
                            onClose();
                        }}
                    >
                        <div className="text-white/70 group-hover:text-white flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-scale"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>
                        </div>
                        <p className="text-white/70 group-hover:text-white text-base font-medium flex-1">유사종 비교 가이드</p>
                    </li>
                    <li 
                        className="flex h-12 items-center gap-4 rounded-xl px-4 hover:bg-white/5 transition-colors group cursor-pointer"
                        onClick={() => {
                            router.push('/tree');
                            onClose();
                        }}
                    >
                        <div className="text-white/70 group-hover:text-white flex items-center justify-center">
                            <BookOpen className="size-6" />
                        </div>
                        <p className="text-white/70 group-hover:text-white text-base font-medium">수목 도감</p>
                    </li>
                </ul>
            </div>

            <div className="h-px bg-white/10 mx-6 my-6"></div>

            <div className="flex-1 flex flex-col min-h-0">
                <div className="px-6 flex items-center justify-between mb-2 gap-2 h-8">
                    {isSearchOpen ? (
                        <div className="flex-1 flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-2 h-8 animate-in slide-in-from-right-2 duration-200">
                            <Search className="size-3.5 text-[#C4F20D]" />
                            <input 
                                autoFocus
                                type="text"
                                placeholder="수목 검색..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="bg-transparent border-none outline-none text-xs text-white placeholder:text-white/20 w-full"
                            />
                            <button 
                                onClick={() => {
                                    setIsSearchOpen(false);
                                    setSearchQuery('');
                                }}
                                className="text-white/40 hover:text-white"
                            >
                                <X className="size-3.5" />
                            </button>
                        </div>
                    ) : (
                        <>
                            <h3 className="text-white text-sm font-bold tracking-tight">수목 리스트 ({items.length})</h3>
                            <button 
                                onClick={() => setIsSearchOpen(true)}
                                className="text-white/40 hover:text-[#C4F20D] transition-colors"
                            >
                                <Search className="size-4" />
                            </button>
                        </>
                    )}
                </div>
                <div className="flex-1 overflow-y-auto px-4 pb-8 custom-scrollbar">
                     <TreeList 
                        items={items.filter(it => 
                            it.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            (it.sciName || '').toLowerCase().includes(searchQuery.toLowerCase())
                        )} 
                        onItemClick={(id) => {
                            onItemClick?.(id.toString());
                            onClose();
                        }}
                     />
                </div>
            </div>

            <div className="p-6 border-t border-white/10 bg-black/20">
                <div className="flex items-center gap-3">
                    <div className="size-10 rounded-full bg-gradient-to-tr from-[#C4F20D]/40 to-[#C4F20D] flex items-center justify-center border border-white/20 overflow-hidden">
                         <User className="size-6 text-white" />
                    </div>
                    <div className="flex flex-col">
                        <p className="text-sm font-bold text-white">{userInfo?.name || '게스트'}</p>
                        <p className="text-[10px] text-white/40">{userInfo?.email || '로그인 필요'}</p>
                    </div>
                    <button 
                        className="ml-auto text-white/40 hover:text-white"
                        onClick={() => {
                            if(confirm("로그아웃 하시겠습니까?")) {
                                localStorage.removeItem("tree-master-user");
                                window.location.reload();
                            }
                        }}
                    >
                        <LogOut className="size-5" />
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
}
