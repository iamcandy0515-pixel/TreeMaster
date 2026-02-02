import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { 
  X, CheckCircle, Eye, EyeOff, RefreshCw, Globe, BookOpen, Map, Sprout, CloudDownload
} from 'lucide-react';
import { TreeService } from '@/lib/tree-service';


interface ApiSyncSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (data: any) => void;
}

export function ApiSyncSettingsModal({ isOpen, onClose }: ApiSyncSettingsModalProps) {
  const [apiKey, setApiKey] = useState('kna_api_key_secure_v2_12345');
  const [showKey, setShowKey] = useState(false);
  
  // Settings state
  const [settings, setSettings] = useState({
    name: true,
    scientificName: true,
    distribution: false,
    images: false,
  });

  // State for sync test
  const [testStatus, setTestStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [lastSync, setLastSync] = useState<string | null>(null);

  const handleTestConnection = async () => {
    setTestStatus('loading');
    try {
      const res = await fetch('/api/kna', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey, operation: 'test_connection' })
      });
      const data = await res.json();
      
      if (data.success) {
        setTestStatus('success');
        setLastSync(new Date().toLocaleDateString());
      } else {
        setTestStatus('error');
      }
    } catch (e) {
      setTestStatus('error');
    }
  };

  const [importStatus, setImportStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleImportData = async () => {
    setImportStatus('loading');
    try {
        // 1. Fetch data from KNA API (Mocked Proxy)
        const res = await fetch('/api/kna', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ apiKey, operation: 'search_tree', query: '소나무' })
        });
        const apiData = await res.json();
        
        if (!apiData.success || !apiData.data) throw new Error("API Failed");

        // 2. Save to Supabase DB via TreeService
        const treeInfo = apiData.data[0]; // Take first result
        await TreeService.saveTree({
            name: `${treeInfo.name} (KNA)`,
            scientific_name: treeInfo.scientificName,
            status: 'draft',
            description: `분포: ${treeInfo.distribution}`,
            main_image_url: treeInfo.imgUrl
        });

        setImportStatus('success');
        // Reset success message after 3 seconds
        setTimeout(() => setImportStatus('idle'), 3000);

    } catch (e) {
        console.error(e);
        setImportStatus('error');
    }
  };


  if (!isOpen) return null;

  // ... (inside return) is just a comment in memory, replace with actual JSX
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#12140a]/90 backdrop-blur-xl w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/10 flex flex-col max-h-[90vh] ring-1 ring-[#c4f20d]/10">
        
        {/* Header */}
        <div className="p-6 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3 mb-1">
            <div className="bg-[#c4f20d]/20 p-2 rounded-xl">
              <RefreshCw className="size-5 text-[#c4f20d]" />
            </div>
            <h2 className="text-lg font-bold text-white tracking-tight">산림청 KNA 연동 설정</h2>
          </div>
          <p className="text-xs text-[#b4ba9c]">국가생물종지식정보시스템 API 통합 관리</p>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
          
          {/* API Key Input */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-white px-1">API Key 입력</label>
            <div className="relative">
              <input 
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 text-sm text-white focus:border-[#c4f20d] focus:ring-1 focus:ring-[#c4f20d] transition-all outline-none placeholder:text-white/20" 
                placeholder="API 인증키를 입력하세요" 
              />
              <button 
                onClick={() => setShowKey(!showKey)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#b4ba9c] hover:text-white"
              >
                {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          {/* Sync Scope Settings */}
          <div className="space-y-3">
            <label className="text-sm font-bold text-white px-1">데이터 연동 범위</label>
            <div className="grid grid-cols-1 gap-2">
              <SettingItem 
                label="수목명 (국명/영문명)" 
                description="국가생물종 표준명"
                icon={BookOpen}
                checked={settings.name} 
                onChange={(c: boolean) => setSettings(s => ({ ...s, name: c }))} 
              />
              <SettingItem 
                label="학명 (Scientific Name)" 
                description="국제 표준 학명"
                icon={Globe}
                checked={settings.scientificName} 
                onChange={(c: boolean) => setSettings(s => ({ ...s, scientificName: c }))} 
              />
              <SettingItem 
                label="분포 및 식생 정보" 
                description="자생지 및 생태 정보"
                icon={Map}
                checked={settings.distribution} 
                onChange={(c: boolean) => setSettings(s => ({ ...s, distribution: c }))} 
              />
              <SettingItem 
                label="특징 및 도감 이미지" 
                description="주요 동정 포인트"
                icon={Sprout}
                checked={settings.images} 
                onChange={(c: boolean) => setSettings(s => ({ ...s, images: c }))} 
              />
            </div>
          </div>

          {/* Test & Status */}
          <div className="flex flex-col gap-3">
            <button 
                onClick={handleTestConnection}
                disabled={testStatus === 'loading'}
                className="w-full py-3.5 rounded-2xl border border-[#c4f20d]/40 text-[#c4f20d] text-sm font-bold hover:bg-[#c4f20d]/5 transition-colors flex items-center justify-center gap-2 group disabled:opacity-50"
            >
                {testStatus === 'loading' ? (
                    <RefreshCw className="size-5 animate-spin" />
                ) : (
                    <CheckCircle className="size-5 group-hover:scale-110 transition-transform" />
                )}
                {testStatus === 'loading' ? '연동 확인 중...' : '연동 테스트'}
            </button>
            
            {testStatus === 'success' && (
                <div className="space-y-3 animate-in slide-in-from-top-2">
                    <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#1a1c0d] border border-[#c4f20d]/10">
                        <div className="flex items-center gap-2">
                            <div className="size-2 rounded-full bg-[#c4f20d] shadow-[0_0_8px_rgba(196,242,13,0.6)] animate-pulse"></div>
                            <span className="text-xs font-bold text-white">연동 성공</span>
                        </div>
                        <span className="text-[10px] text-[#b4ba9c]">마지막 동기화: {lastSync}</span>
                    </div>

                    <button 
                        onClick={handleImportData}
                        disabled={importStatus === 'loading'}
                        className="w-full py-3 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-bold hover:bg-white/10 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                         {importStatus === 'loading' ? (
                            <RefreshCw className="size-4 animate-spin" />
                        ) : (
                            <CloudDownload className="size-4" />
                        )}
                        {importStatus === 'loading' ? '데이터 가져오는 중...' : '최신 데이터로 DB 업데이트'}
                    </button>

                    {importStatus === 'success' && (
                        <p className="text-center text-[10px] text-[#c4f20d]">
                            ✨ 1개의 새로운 수목 데이터가 추가되었습니다.
                        </p>
                    )}
                </div>
            )}
            
            {testStatus === 'error' && (
                <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-red-900/20 border border-red-500/20 animate-in slide-in-from-top-2">
                    <div className="flex items-center gap-2">
                        <div className="size-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]"></div>
                        <span className="text-xs font-bold text-red-400">연동 실패</span>
                    </div>
                    <span className="text-[10px] text-red-300/60">API Key를 확인하세요</span>
                </div>
            )}
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-6 pt-2 grid grid-cols-2 gap-3 border-t border-white/5 bg-[#12140a]">
          <button 
            onClick={onClose}
            className="py-4 rounded-2xl bg-white/5 text-white text-sm font-bold hover:bg-white/10 transition-colors"
          >
            닫기
          </button>
          <button 
            onClick={onClose}
            className="py-4 rounded-2xl bg-[#c4f20d] text-black text-sm font-black shadow-lg shadow-[#c4f20d]/20 hover:brightness-110 transition-all"
          >
            설정 저장
          </button>
        </div>

      </div>
    </div>
  );
}

// Sub-component for individual settings
function SettingItem({ label, description, checked, onChange, icon: Icon }: any) {
  return (
    <label className={cn(
      "flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer group select-none",
      checked 
        ? "bg-[#c4f20d]/5 border-[#c4f20d]/30" 
        : "bg-white/5 border-white/5 hover:bg-white/10"
    )}>
      <div className="flex items-center gap-3">
        <div className={cn("p-2 rounded-lg", checked ? "bg-[#c4f20d]/20 text-[#c4f20d]" : "bg-white/5 text-white/40")}>
            <Icon className="size-4" />
        </div>
        <div className="flex flex-col">
            <span className={cn("text-sm font-medium", checked ? "text-white" : "text-[#b4ba9c]")}>{label}</span>
            <span className="text-[10px] text-white/30">{description}</span>
        </div>
      </div>
      <input 
        type="checkbox" 
        className="size-5 rounded border-white/20 bg-transparent text-[#c4f20d] focus:ring-[#c4f20d] focus:ring-offset-0 cursor-pointer"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
    </label>
  );
}
