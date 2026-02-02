"use client";

import React, { useState } from 'react';
import { cn } from "@/lib/utils";
import { TreeList } from '@/components/ui/tree-list';
import { Menu, School, Settings, BookOpen, User, LogOut, CheckCircle, Circle, Search, X, MessageSquare } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { UserInfo } from '@/components/ui/user-onboarding-modal';
import { TreeService } from '@/lib/tree-service';
import { UserService } from '@/lib/user-service';
import { TreeItem } from '@/components/ui/tree-list';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onItemClick?: (id: string) => void;
  userInfo?: UserInfo | null;
}

export function Drawer({ isOpen, onClose, onItemClick, userInfo }: DrawerProps) {
  const router = useRouter();
  const [items, setItems] = useState<TreeItem[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Prevent scrolling and Fetch Data
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      fetchData();
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen, userInfo]);

  const fetchData = async () => {
     try {
         const trees = await TreeService.getAllTrees();
         let studiedIds = new Set<string>();
         
         if (userInfo?.id) {
             const collection = await UserService.getUserCollection(userInfo.id);
             collection?.forEach((c: any) => studiedIds.add(c.tree_id));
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
  };

  if (!isOpen) return null;


  return (
    <div className="fixed inset-0 z-50 flex">
        {/* Backdrop */}
        <div 
            className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity" 
            onClick={onClose}
        />
        
        {/* Drawer Content */}
        <div className="relative w-10/12 max-w-[320px] h-full bg-[#1E2210]/95 backdrop-blur-xl border-r border-white/10 flex flex-col shadow-2xl animate-in slide-in-from-left duration-300">
            
            {/* Header */}
            <div className="flex items-center p-6 pb-2 justify-between">
                <div className="flex items-center gap-3">
                    <div className="size-8 bg-[#C4F20D] rounded-lg flex items-center justify-center">
                         {/* Replace with Logo Icon if available */}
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

            {/* Menu Items */}
            <div className="px-6 pt-6">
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
                        <div className="size-2 rounded-full bg-[#C4F20D] shadow-[0_0_8px_rgba(196,242,13,0.8)]"></div>
                    </li>
                    {/* Confusion Guide (New) */}
                    <li 
                        className="flex h-12 items-center gap-4 rounded-xl px-4 hover:bg-white/5 transition-colors group cursor-pointer"
                        onClick={() => {
                            router.push('/compare');
                            onClose();
                        }}
                    >
                        <div className="text-white/70 group-hover:text-white flex items-center justify-center">
                            {/* Balance Icon substitute */}
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-scale"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>
                        </div>
                        <p className="text-white/70 group-hover:text-white text-base font-medium flex-1">유사종 비교 가이드</p>
                        <span className="bg-[#C4F20D] text-black text-[10px] font-bold px-1.5 py-0.5 rounded-full">NEW</span>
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
                    
                    {/* Feedback Link (Google Form) */}
                    <li 
                        className="flex h-12 items-center gap-4 rounded-xl px-4 hover:bg-white/5 transition-colors group cursor-pointer"
                        onClick={() => {
                            const feedbackUrl = "https://docs.google.com/forms/d/e/1FAIpQLSc0HQcyR6rhQuYayfFiFAXW8WtaGyjvqVT6DpsQru70szyOgg/viewform";
                            window.open(feedbackUrl, '_blank');
                        }}
                    >
                        <div className="text-white/70 group-hover:text-white flex items-center justify-center">
                            <MessageSquare className="size-6" />
                        </div>
                        <div className="flex-1">
                            <p className="text-white/70 group-hover:text-white text-base font-medium">의견 보내기</p>
                            <p className="text-[10px] text-white/30">Google 설문지로 이동</p>
                        </div>
                    </li>

                    <li className="flex h-12 items-center gap-4 rounded-xl px-4 hover:bg-white/5 transition-colors group cursor-pointer">
                        <div className="text-white/70 group-hover:text-white flex items-center justify-center">
                            <Settings className="size-6" />
                        </div>
                        <p className="text-white/70 group-hover:text-white text-base font-medium">설정</p>
                    </li>
                </ul>
            </div>

            <div className="h-px bg-white/10 mx-6 my-6"></div>

            {/* Tree List */}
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

             {/* Footer */}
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
                            // Simple logout for demo: clear storage and reload to trigger modal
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
