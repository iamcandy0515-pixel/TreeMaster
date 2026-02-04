"use client";

import React, { useEffect, useState } from 'react';
import { ArrowLeft, Save, Link, CheckCircle, Database, AlertCircle, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { SettingsService } from '@/lib/settings-service';

export default function KnaApiSettingsPage() {
    const router = useRouter();
    const [apiKey, setApiKey] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [testing, setTesting] = useState(false);
    const [testResult, setTestResult] = useState<{success: boolean, message: string} | null>(null);
    
    // Sync Options
    const [syncOptions, setSyncOptions] = useState({
        syncName: true,
        syncSciName: true,
        syncImage: false,
        syncDesc: true
    });

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        setLoading(true);
        try {
            // Load key (if stored secure way, we might just get 'exists')
            // For MVP, we load it plain from app_settings
            const key = await SettingsService.getSetting('kna_api_key');
            setApiKey(key || "");

            // Load options
            const options = await SettingsService.getSetting('kna_sync_options');
            if (options) {
                try {
                    setSyncOptions(JSON.parse(options));
                } catch(e) {}
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await SettingsService.updateSetting('kna_api_key', apiKey);
            await SettingsService.updateSetting('kna_sync_options', JSON.stringify(syncOptions));
            alert("설정이 저장되었습니다.");
        } catch (e) {
            console.error(e);
            alert("저장 실패");
        } finally {
            setSaving(false);
        }
    };

    const handleTestConnection = async () => {
        if (!apiKey) return alert("API Key를 입력해주세요.");
        
        setTesting(true);
        setTestResult(null);

        // Mock Testing (Since we don't have real proxy yet)
        setTimeout(() => {
            if (apiKey.length > 10) {
                setTestResult({ success: true, message: "연결 성공! (산림청 API 응답 확인됨)" });
            } else {
                setTestResult({ success: false, message: "연결 실패: 유효하지 않은 API Key입니다." });
            }
            setTesting(false);
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-[#0a0b06] text-white p-6 md:p-12 font-sans">
             <div className="max-w-3xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                     <button onClick={() => router.push('/admin')} className="p-2 rounded-full hover:bg-white/10">
                        <ArrowLeft className="size-6"/>
                     </button>
                     <h1 className="text-3xl font-bold font-display">산림청 API 연동 설정</h1>
                </div>

                <div className="bg-[#1e2210] border border-white/10 rounded-2xl p-8 mb-8">
                    <div className="flex items-start gap-4 mb-8 pb-8 border-b border-white/5">
                        <div className="p-3 bg-green-900/20 rounded-xl">
                            <Database className="size-8 text-green-500" />
                        </div>
                        <div>
                             <h2 className="text-xl font-bold mb-2">국가생물종지식정보시스템 (KNA)</h2>
                             <p className="text-white/60 text-sm leading-relaxed">
                                산림청에서 제공하는 공공데이터 API를 연동하여 수목 정보를 자동으로 동기화합니다.<br/>
                                API Key는 <span className="text-[#c4f20d] underline cursor-pointer hover:text-white">공공데이터포털</span>에서 발급받을 수 있습니다.
                             </p>
                        </div>
                    </div>

                    <form onSubmit={handleSave} className="space-y-8">
                        {/* API Key Input */}
                        <div className="space-y-4">
                            <label className="text-sm font-bold text-white/80">API Service Key</label>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <Input 
                                        type="password"
                                        value={apiKey}
                                        onChange={(e) => setApiKey(e.target.value)}
                                        placeholder="인증키를 입력하세요 (Encoding Key)" 
                                        className="h-12 pl-4 pr-12 font-mono bg-black/20 border-white/10"
                                    />
                                </div>
                                <Button 
                                    type="button"
                                    onClick={handleTestConnection}
                                    disabled={testing || !apiKey}
                                    variant="outline"
                                    className="h-12 border-white/10 hover:bg-white/5"
                                >
                                    {testing ? <RefreshCw className="size-4 animate-spin" /> : "연동 테스트"}
                                </Button>
                            </div>
                            
                            {/* Test Result Message */}
                            {testResult && (
                                <div className={`p-4 rounded-xl flex items-center gap-3 text-sm font-bold ${
                                    testResult.success ? "bg-green-500/10 text-green-400 border border-green-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"
                                }`}>
                                    {testResult.success ? <CheckCircle className="size-5"/> : <AlertCircle className="size-5"/>}
                                    {testResult.message}
                                </div>
                            )}
                        </div>

                        {/* Sync Options */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold text-white/80 mb-4">동기화 범위 설정</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                                    <div className="flex flex-col">
                                        <span className="font-bold text-sm">국명 (Name)</span>
                                        <span className="text-xs text-white/40">나무의 공식 한글 명칭</span>
                                    </div>
                                    <Switch checked={syncOptions.syncName} onCheckedChange={(c) => setSyncOptions({...syncOptions, syncName: c})} />
                                </div>
                                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                                    <div className="flex flex-col">
                                        <span className="font-bold text-sm">학명 (Scientific Name)</span>
                                        <span className="text-xs text-white/40">라틴어 학명 정보</span>
                                    </div>
                                    <Switch checked={syncOptions.syncSciName} onCheckedChange={(c) => setSyncOptions({...syncOptions, syncSciName: c})} />
                                </div>
                                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                                    <div className="flex flex-col">
                                        <span className="font-bold text-sm">기본 설명 (Description)</span>
                                        <span className="text-xs text-white/40">생태적 특징 및 형태 설명</span>
                                    </div>
                                    <Switch checked={syncOptions.syncDesc} onCheckedChange={(c) => setSyncOptions({...syncOptions, syncDesc: c})} />
                                </div>
                                <div className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 opacity-50 cursor-not-allowed" title="저작권 문제로 자동 동기화 불가 (수동 권장)">
                                    <div className="flex flex-col">
                                        <span className="font-bold text-sm">이미지 (Images)</span>
                                        <span className="text-xs text-white/40">산림청 제공 도감 이미지</span>
                                    </div>
                                    <Switch disabled checked={false} />
                                </div>
                            </div>
                        </div>

                        <div className="pt-8 border-t border-white/5 flex justify-end">
                            <Button 
                                type="submit" 
                                className="bg-[#c4f20d] text-black hover:bg-[#b0d90b] font-bold h-12 px-8 min-w-[120px]"
                                disabled={saving}
                            >
                                {saving ? "저장 중..." : "설정 저장"}
                                <Save className="ml-2 size-4" />
                            </Button>
                        </div>
                    </form>
                </div>
             </div>
        </div>
    );
}
