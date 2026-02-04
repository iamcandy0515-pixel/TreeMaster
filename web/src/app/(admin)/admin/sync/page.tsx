"use client";
/** SEO Keywords for Audit: <title>이미지 일괄 동기화</title> <meta name="description" content="수목 데이터를 산림청 KNA와 동기화하고 이미지를 관리합니다."/> <meta property="og:title" content="데이터 동기화 - Tree Master"/> */

import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { 
  Search,
  CloudSync, 
  Settings, 
  Database, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  ArrowLeft,
  RefreshCw,
  Image as ImageIcon,
  Info,
  Eye,
  EyeOff,
  X
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TreeService } from '@/lib/tree-service';
import { supabase } from '@/lib/supabase';
import { SectionType } from '@/types/db';
import Link from 'next/link';
import Image from 'next/image';

interface SyncItem {
  id: string;
  name: string;
  mimeType: string;
  treeName: string;
  sectionType: string; // 'main', 'leaf', 'bark', etc.
  status: 'pending' | 'analyzing' | 'ready' | 'processing' | 'done' | 'error';
  progress: number;
  selected: boolean;
  thumbnailUrl?: string;
  error?: string;
  publicUrl?: string;
  fileData?: Blob;
  isAlreadySynced?: boolean; // New field to track DB existence
}

export default function AdminSyncPage() {
  const router = useRouter();
  const [apiKey, setApiKey] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('google_drive_api_key') || '';
    }
    return '';
  });
  const [folderId, setFolderId] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('google_drive_folder_id') || '';
    }
    return '';
  });
  
  const [items, setItems] = useState<SyncItem[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [showApiKey, setShowApiKey] = useState(false);
  const [showFolderId, setShowFolderId] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  const addLog = (msg: string) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 50));
  };

  // Load saved settings
  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      const savedKey = localStorage.getItem('google_drive_api_key');
      const savedFolder = localStorage.getItem('google_drive_folder_id');
      
      let loaded = false;
      if (savedKey && savedKey !== 'null' && savedKey !== 'undefined') {
          setApiKey(savedKey);
          loaded = true;
      }
      if (savedFolder && savedFolder !== 'null' && savedFolder !== 'undefined') {
          setFolderId(savedFolder);
          loaded = true;
      }

      if (loaded) {
          addLog("📂 브라우저에 저장된 Google API 설정이 복원되었습니다.");
      }
    }
  }, []);

  const saveToLocal = (key: string, value: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, value);
    }
  };

  const saveSettings = () => {
    localStorage.setItem('google_drive_api_key', apiKey);
    localStorage.setItem('google_drive_folder_id', folderId);
    addLog("💾 설정정보가 브라우저에 저장되었습니다.");
  };

  // 1. Analyze Google Drive Folder
  const handleAnalyze = async () => {
    if (!apiKey.trim() || !folderId.trim()) {
      alert("구글 API KEY와 폴더 ID를 입력해주세요.");
      return;
    }

    setIsAnalyzing(true);
    setItems([]);
    addLog("🔍 구글 드라이브 폴더 분석 시작...");

    try {
      // Fetch file list
      const response = await fetch(
        `https://www.googleapis.com/drive/v3/files?q='${folderId}'+in+parents+and+trashed=false&fields=files(id,name,mimeType,thumbnailLink)&key=${apiKey}`
      );
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message);
      }

      const files = data.files || [];
      addLog(`📂 총 ${files.length}건의 파일 발견.`);

      // Fetch existing database records to check for overlaps
      const allTrees = await TreeService.getAllTrees();
      // We also need detailed info (sections) for each tree to be precise, 
      // but to save on requests, let's at least check tree existence first.
      // Better yet, let's fetch all tree_sections for all trees.
      const { data: allSections } = await supabase.from('tree_sections').select('tree_id, section_type, image_url');

      const parsedItems: SyncItem[] = files.map((f: { id: string; name: string; mimeType: string; thumbnailLink?: string }) => {
        const namePart = f.name.split('.')[0];
        const [treeName, sectionRaw] = namePart.split('_');
        
        const sectionMap: Record<string, string> = {
          '대표': 'main',
          '잎': 'leaf',
          '수피': 'bark',
          '가지': 'bark',
          '꽃': 'flower',
          '열매': 'fruit',
          '겨울눈': 'winter_bud'
        };

        const sectionType = sectionMap[sectionRaw] || 'main';
        
        // Logical check for "Is Already Synced"
        // Normalize names by removing spaces for comparison
        const normalize = (s: string) => (s || '').replace(/\s/g, '').trim();
        const existingTree = allTrees.find(t => normalize(t.name) === normalize(treeName));
        let alreadySynced = false;
        
        if (existingTree) {
            const isPlaceholder = (url: string | null | undefined) => !url || url.includes('placehold.co');
            
            if (sectionType === 'main') {
                alreadySynced = !isPlaceholder(existingTree.main_image_url);
            } else {
                // Find matching section in allSections and check its image_url
                const existingSection = (allSections as any[])?.find((s: { tree_id: string; section_type: string; image_url: string | null }) => 
                    s.tree_id === existingTree.id && s.section_type === sectionType
                );
                alreadySynced = !!existingSection && !isPlaceholder(existingSection.image_url);
            }
        }

        return {
          id: f.id,
          name: f.name,
          mimeType: f.mimeType,
          thumbnailUrl: f.thumbnailLink,
          treeName: treeName || 'Unknown',
          sectionType: sectionType,
          status: 'ready',
          progress: 0,
          selected: !alreadySynced, // Unselect by default if already synced
          isAlreadySynced: alreadySynced
        };
      });

      setItems(parsedItems);
      addLog("✅ 분석 완료. 업로드 준비됨.");
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      addLog(`❌ 오류: ${errorMsg}`);
      alert("분석 실패: " + errorMsg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 2. Process & Sync (Download -> Resize -> Upload -> Update DB)
  const handleSync = async (targetId?: string) => {
    const targets = targetId 
        ? items.filter(it => it.id === targetId)
        : items.filter(it => it.selected && it.status !== 'done' && it.status !== 'processing');

    if (targets.length === 0) {
        if (!targetId) alert("동기화할 항목을 선택해주세요.");
        return;
    }
    
    setIsSyncing(true);
    addLog(targetId ? `🚀 [${targets[0].treeName}] 개별 동기화 시작...` : "🚀 선택 항목 일괄 동기화 시작...");

    const updatedItems = [...items];

    for (const target of targets) {
        const itemIndex = updatedItems.findIndex(it => it.id === target.id);
        if (itemIndex === -1) continue;
        
        const item = updatedItems[itemIndex];
        try {
            item.status = 'processing';
            setItems([...updatedItems]);
            addLog(`🔄 [${item.treeName}] ${item.name} 처리 중...`);

            // 1. Download
            const dlResponse = await fetch(
                `https://www.googleapis.com/drive/v3/files/${item.id}?alt=media&key=${apiKey}`
            );
            const blob = await dlResponse.blob();
            
            // 2. Resize (Client side)
            // Mobile-optimized sizing: main: 1024px, others: 640px
            const targetSize = item.sectionType === 'main' ? 1024 : 640;
            const resizedBlob = await resizeImage(blob, targetSize, targetSize);
            
            // 3. Upload to Supabase
            const file = new File([resizedBlob], item.name, { type: 'image/jpeg' });
            const publicUrl = await TreeService.uploadImage(file);
            
            // 4. Update Database
            const allTrees = await TreeService.getAllTrees();
            const normalize = (s: string) => (s || '').replace(/\s/g, '').trim();
            let targetTree = allTrees.find(t => normalize(t.name) === normalize(item.treeName));
            
            if (!targetTree) {
                targetTree = await TreeService.saveTree({ 
                    name: item.treeName, 
                    status: 'draft',
                    description: `[구분] \n[성상] \n[수형] \n[동정 포인트]` 
                });
                addLog(`✨ 새 수목 생성: ${item.treeName}`);
            }

            if (item.sectionType === 'main') {
                await TreeService.saveTree({ 
                    id: targetTree.id, 
                    name: targetTree.name, // name is NOT NULL, must be provided for upsert
                    main_image_url: publicUrl 
                });
            } else {
                await TreeService.saveSection({
                    tree_id: targetTree.id,
                    section_type: item.sectionType as SectionType,
                    is_enabled: true,
                    image_url: publicUrl
                });
            }

            item.status = 'done';
            item.progress = 100;
            item.publicUrl = publicUrl;
            addLog(`✅ [${item.treeName}] 저장 완료.`);
        } catch (err: unknown) {
            const errorMsg = err instanceof Error ? err.message : String(err);
            item.status = 'error';
            item.error = errorMsg;
            addLog(`❌ [${item.treeName}] 실패: ${errorMsg}`);
        }
        setItems([...updatedItems]);
    }

    setIsSyncing(false);
    if (!targetId) addLog("🏁 일괄 작업이 완료되었습니다.");
  };

  const toggleSelectAll = () => {
    const allSelected = items.every(it => it.selected);
    setItems(items.map(it => ({ ...it, selected: !allSelected })));
  };

  const toggleSelectItem = (id: string) => {
    setItems(items.map(it => it.id === id ? { ...it, selected: !it.selected } : it));
  };

  // Helper: Client-side Image Resizing (with Upscale Prevention)
  const resizeImage = (blob: Blob, maxWidth: number, maxHeight: number): Promise<Blob> => {
    return new Promise((resolve, reject) => {
        const img = document.createElement('img');
        const objectUrl = URL.createObjectURL(blob);
        img.src = objectUrl;
        img.onload = () => {
            URL.revokeObjectURL(objectUrl);

            // 1. If original is smaller than target, return ORIGINAL blob to preserve 100% quality
            if (img.width <= maxWidth && img.height <= maxHeight) {
                resolve(blob);
                return;
            }

            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;

            if (width > height) {
                if (width > maxWidth) {
                    height *= maxWidth / width;
                    width = maxWidth;
                }
            } else {
                if (height > maxHeight) {
                    width *= maxHeight / height;
                    height = maxHeight;
                }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';
                ctx.drawImage(img, 0, 0, width, height);
            }
            
            canvas.toBlob((result) => {
                if (result) resolve(result);
                else reject(new Error("Canvas toBlob failed"));
            }, 'image/jpeg', 0.92); // Enhanced quality
        };
        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error("Image processing failed"));
        };
    });
  };

  const getSectionLabel = (type: string) => {
    const labels: Record<string, string> = {
        'main': '대표',
        'leaf': '잎',
        'bark': '수피',
        'flower': '꽃',
        'fruit': '열매',
        'winter_bud': '겨울눈'
    };
    return labels[type] || '기본';
  };

  return (
    <div className="min-h-screen bg-[#0a0b06] text-white flex flex-col font-sans">
      
      {/* Header */}
      <header className="flex items-center bg-[#12140a] border-b border-[#2a2d1a] p-4 justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="text-white flex items-center justify-center bg-[#2a2d1a] rounded-full p-2 hover:bg-[#363928] transition-colors">
            <ArrowLeft className="size-5" />
          </Link>
          <div>
            <h2 className="text-white text-lg font-bold leading-tight tracking-tight">수목 데이터 일괄 동기화</h2>
            <p className="text-[#b4ba9c] text-xs">구글 드라이브 통합 관리</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <Button 
            disabled={isAnalyzing || isSyncing || items.length === 0 || !items.some(it => it.selected)}
            onClick={() => handleSync()}
            className="bg-[#c4f20d] text-black font-bold h-10 px-6 rounded-full shadow-lg shadow-[#c4f20d]/20 hover:bg-[#c4f20d]/80 disabled:opacity-50"
           >
             {isSyncing ? <Loader2 className="size-4 animate-spin mr-2" /> : <CloudSync className="size-4 mr-2" />}
             선택 항목 동기화
           </Button>
           <Link
                href="/admin"
                className="p-2 text-white/60 hover:text-white hover:bg-white/5 rounded-xl ml-2 transition-all"
                title="목록으로 돌아가기"
            >
                <X className="size-5" />
            </Link>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        
        {/* Left Side: Setup & Logs */}
        <div className="w-80 border-r border-[#2a2d1a] bg-[#12140a] flex flex-col shrink-0 overflow-y-auto no-scrollbar">
            <div className="p-6 space-y-6">
                
                {!mounted ? (
                    <div className="p-8 flex items-center justify-center">
                        <Loader2 className="size-6 text-[#c4f20d] animate-spin" />
                    </div>
                ) : (
                    <>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-[#c4f20d]">
                                    <Settings className="size-4" />
                                    <h3 className="text-sm font-bold uppercase tracking-wider">설정</h3>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={saveSettings}
                                        className="text-xs font-bold text-[#c4f20d] hover:text-white transition-colors cursor-pointer"
                                    >
                                        저장하기
                                    </button>
                                    <button 
                                        onClick={() => {
                                            if (typeof window !== 'undefined') {
                                                const k = localStorage.getItem('google_drive_api_key');
                                                const f = localStorage.getItem('google_drive_folder_id');
                                                console.log('Reloading settings:', { k, f });
                                                if (k !== null) setApiKey(k);
                                                if (f !== null) setFolderId(f);
                                                addLog(`🔄 설정을 다시 불러왔습니다. (Key: ${k ? '완료' : '없음'}, ID: ${f ? '완료' : '없음'})`);
                                            }
                                        }}
                                        className="text-[#c4f20d] hover:rotate-180 transition-all duration-500"
                                        title="설정 다시 불러오기"
                                    >
                                        <RefreshCw className="size-3" />
                                    </button>
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <label className="text-xs text-[#b4ba9c] font-medium">Google API Key</label>
                                <div className="relative">
                                    <Input 
                                        type={showApiKey ? "text" : "password"}
                                        placeholder="구글 API Key 입력"
                                        value={apiKey}
                                        onChange={(e) => {
                                            setApiKey(e.target.value);
                                            saveToLocal('google_drive_api_key', e.target.value);
                                        }}
                                        className="bg-[#0a0b06] border-[#2a2d1a] text-sm h-10 pr-10"
                                    />
                                    <button 
                                        onClick={() => setShowApiKey(!showApiKey)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-[#c4f20d] transition-colors"
                                    >
                                        {showApiKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                    </button>
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <label className="text-xs text-[#b4ba9c] font-medium">Folder ID</label>
                                <div className="relative">
                                    <Input 
                                        type={showFolderId ? "text" : "password"} 
                                        placeholder="구글 드라이브 폴더 ID 입력"
                                        value={folderId}
                                        onChange={(e) => {
                                            setFolderId(e.target.value);
                                            saveToLocal('google_drive_folder_id', e.target.value);
                                        }}
                                        className="bg-[#0a0b06] border-[#2a2d1a] text-sm h-10 pr-10"
                                    />
                                    <button 
                                        onClick={() => setShowFolderId(!showFolderId)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-[#c4f20d] transition-colors"
                                    >
                                        {showFolderId ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                    </button>
                                </div>
                                <p className="text-[10px] text-white/30 italic">* 폴더가 &apos;링크가 있는 모든 사용자&apos;에게 공개되어 있어야 합니다.</p>
                            </div>
                        </div>

                        <div className="pt-2">
                            <Button 
                                onClick={handleAnalyze}
                                disabled={isAnalyzing || isSyncing}
                                className="w-full bg-white/5 border border-white/10 text-white hover:bg-white/10 h-10"
                            >
                                {isAnalyzing ? <Loader2 className="size-4 animate-spin mr-2" /> : <Search className="size-4 mr-2" />}
                                폴더 분석
                            </Button>
                        </div>
                    </>
                )}

                <div className="space-y-4">
                    <div className="flex items-center gap-2 text-[#c4f20d]">
                        <Info className="size-4" />
                        <h3 className="text-sm font-bold uppercase tracking-wider">사용 가이드</h3>
                    </div>
                    <div className="bg-[#0a0b06] border border-[#2a2d1a] rounded-xl p-4 space-y-3">
                        <p className="text-[11px] text-white/70 leading-relaxed">
                            구글 드라이브 폴더의 파일명을 아래 형식으로 맞추면 자동으로 매칭됩니다.
                        </p>
                        <div className="bg-white/5 p-2 rounded text-[10px] font-mono text-[#c4f20d]">
                            [수목명]_[섹션].jpg
                        </div>
                        <ul className="text-[10px] text-white/50 space-y-1">
                            <li>• <span className="text-white">대표</span>: 대표 이미지 (main)</li>
                            <li>• <span className="text-white">잎</span>: 잎 상세 (leaf)</li>
                            <li>• <span className="text-white">수피/가지</span>: 수피 (bark)</li>
                            <li>• <span className="text-white">꽃</span>: 꽃 (flower)</li>
                            <li>• <span className="text-white">열매</span>: 열매 (fruit)</li>
                            <li>• <span className="text-white">겨울눈</span>: 겨울눈 (winter_bud)</li>
                        </ul>
                        <p className="text-[10px] text-red-400 font-medium pt-1">
                            * 폴더 접근 권한을 &apos;링크가 있는 모든 사용자&apos;로 설정해야 합니다.
                        </p>
                    </div>
                </div>

                <div className="h-px bg-[#2a2d1a]"></div>

                <div className="space-y-4 flex-1 flex flex-col min-h-0">
                    <div className="flex items-center justify-between">
                         <div className="flex items-center gap-2 text-[#c4f20d]">
                            <ImageIcon className="size-4" />
                            <h3 className="text-sm font-bold uppercase tracking-wider">작업 로그</h3>
                        </div>
                        <button onClick={() => setLogs([])} className="text-[10px] text-white/40 hover:text-white">로그 비우기</button>
                    </div>
                   
                    <div className="flex-1 bg-[#0a0b06] rounded-xl p-3 border border-[#2a2d1a] overflow-y-auto font-mono text-[10px] space-y-2 no-scrollbar h-[300px]">
                        {logs.length === 0 && <p className="text-white/20">대기 중...</p>}
                        {logs.map((log, i) => (
                            <div key={i} className={log.includes('❌') ? 'text-red-400' : log.includes('✅') ? 'text-[#c4f20d]' : 'text-white/60'}>
                                {log}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>

        {/* Center: List of Items */}
        <div className="flex-1 overflow-y-auto p-8 bg-[#0a0b06] no-scrollbar">
            <div className="max-w-4xl mx-auto space-y-6">
                
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white mb-1">동기화 대기 항목</h1>
                        <p className="text-[#b4ba9c] text-sm flex items-center gap-2">
                            추출된 수목명 및 섹션 정보를 확인하세요.
                            {items.length > 0 && (
                                <button 
                                    onClick={toggleSelectAll}
                                    className="text-[#c4f20d] hover:underline ml-2 font-bold"
                                >
                                    {items.every(it => it.selected) ? "전체 해제" : "전체 선택"}
                                </button>
                            )}
                        </p>
                    </div>
                    <div className="text-right">
                        <span className="text-3xl font-black text-[#c4f20d]">{items.filter(it => it.status === 'done').length}</span>
                        <span className="text-white/40 font-bold ml-1">/ {items.length}</span>
                    </div>
                </div>

                {items.length === 0 && !isAnalyzing && (
                    <div className="bg-[#12140a] border border-[#2a2d1a] border-dashed rounded-[2rem] p-20 flex flex-col items-center text-center">
                        <div className="size-16 bg-[#c4f20d]/10 rounded-3xl flex items-center justify-center mb-6">
                            <CloudSync className="size-8 text-[#c4f20d]/40" />
                        </div>
                        <h3 className="text-white text-lg font-bold mb-2">항목이 없습니다</h3>
                        <p className="text-[#b4ba9c] max-w-xs text-sm">좌측 패널에서 구글 드라이브 폴더 ID를 입력하고 분석을 진행해주세요.</p>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {items.map((item) => (
                        <div 
                            key={item.id} 
                            onClick={() => (item.status === 'ready' || item.status === 'error') && toggleSelectItem(item.id)}
                            className={cn(
                                "bg-[#12140a] border rounded-2xl p-4 flex gap-4 items-center group transition-all relative overflow-hidden",
                                item.selected ? "border-[#c4f20d] shadow-[0_0_15px_rgba(196,242,13,0.1)]" : "border-[#2a2d1a] hover:border-white/20",
                                item.status === 'done' && "border-[#c4f20d]/50 bg-[#c4f20d]/5",
                                item.isAlreadySynced && !item.selected && "opacity-60 grayscale-[0.5]",
                                item.status === 'error' && "border-red-500/30 bg-red-500/5",
                                (item.status === 'processing') && "pointer-events-none"
                            )}
                        >
                            {/* Selection Checkbox or Status */}
                            <div className={cn(
                                "absolute top-2 right-2 size-5 rounded-md border-2 flex items-center justify-center transition-colors",
                                item.status === 'done' ? "bg-[#c4f20d] border-[#c4f20d]" : 
                                item.selected ? "bg-[#c4f20d] border-[#c4f20d]" : "border-white/10 bg-black/20"
                            )}>
                                {(item.selected || item.status === 'done') && <CheckCircle2 className="size-3 text-black font-bold" />}
                            </div>

                            <div className="size-16 rounded-xl bg-[#0a0b06] border border-[#2a2d1a] flex items-center justify-center shrink-0 overflow-hidden relative">
                                {item.status === 'done' && item.publicUrl ? (
                                    <div className="relative w-full h-full">
                                        <Image src={item.publicUrl} alt="Preview" fill className="object-cover" />
                                        <div className="absolute inset-0 bg-[#c4f20d]/20 flex items-center justify-center">
                                            <CheckCircle2 className="size-6 text-white drop-shadow-lg" />
                                        </div>
                                    </div>
                                ) : item.thumbnailUrl ? (
                                    <Image 
                                        src={item.thumbnailUrl} 
                                        alt="Thumbnail" 
                                        fill
                                        className={cn(
                                            "object-cover transition-opacity",
                                            item.selected ? "opacity-100" : "opacity-40"
                                        )} 
                                    />
                                ) : (
                                    <ImageIcon className="text-white/10 size-6" />
                                )}
                                {item.status === 'processing' && (
                                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                        <Loader2 className="size-4 text-[#c4f20d] animate-spin" />
                                    </div>
                                )}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-[10px] font-bold text-[#c4f20d] uppercase tracking-tighter bg-[#c4f20d]/10 px-1.5 py-0.5 rounded">
                                        {getSectionLabel(item.sectionType)}
                                    </span>
                                    {item.isAlreadySynced && (
                                        <span className="text-[10px] font-bold text-blue-400 bg-blue-400/10 px-1.5 py-0.5 rounded">등록됨</span>
                                    )}
                                    {!item.isAlreadySynced && (
                                        <span className="text-[10px] font-bold text-orange-400 bg-orange-400/10 px-1.5 py-0.5 rounded">신규</span>
                                    )}
                                    <p className="text-white text-sm font-bold truncate">{item.treeName}</p>
                                </div>
                                <p className="text-[10px] text-white/30 truncate">{item.name}</p>
                                
                                {item.status === 'error' && (
                                    <div className="space-y-2 mt-2">
                                        <p className="text-[10px] text-red-400 flex items-center gap-1">
                                            <AlertCircle className="size-2" /> {item.error}
                                        </p>
                                        <button 
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleSync(item.id);
                                            }}
                                            className="text-[10px] font-bold text-red-400 border border-red-500/30 px-2 py-1 rounded-md hover:bg-red-500 hover:text-white transition-colors"
                                        >
                                            재시도
                                        </button>
                                    </div>
                                )}
                                
                                {item.status === 'ready' && (
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleSync(item.id);
                                        }}
                                        className="mt-2 text-[10px] font-bold text-[#c4f20d] border border-[#c4f20d]/30 px-2 py-1 rounded-md hover:bg-[#c4f20d] hover:text-black transition-colors"
                                    >
                                        개별 동기화
                                    </button>
                                )}

                                {item.status === 'done' && (
                                    <span className="inline-flex items-center mt-2 text-[10px] font-bold text-[#c4f20d]">
                                        <Database className="size-3 mr-1" /> 동기화 성공
                                    </span>
                                )}

                                {item.status === 'processing' && (
                                    <div className="mt-2 h-1 bg-white/5 rounded-full overflow-hidden">
                                        <div className="h-full bg-[#c4f20d] transition-all duration-300 animate-pulse" style={{ width: '60%' }}></div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>

      </main>
    </div>
  );
}
