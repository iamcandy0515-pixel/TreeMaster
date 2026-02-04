"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { User, Mail, Phone, Trees, KeyRound } from "lucide-react";
import { UserService } from "@/lib/user-service";
import { SettingsService } from "@/lib/settings-service";
import { User as DBUser } from "@/types/db";

interface UserOnboardingModalProps {
  onComplete: (user: DBUser) => void;
}

export type UserInfo = DBUser; 

export function UserOnboardingModal({ onComplete }: UserOnboardingModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false); // Default to Return user for better UX if already registered
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    accessCode: "",
  });

  // Phone number auto-formatting (010-0000-0000)
  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/[^\d]/g, '');
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 7) return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    return `${numbers.slice(0, 3)}-${numbers.slice(3, 7)}-${numbers.slice(7, 11)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setFormData({ ...formData, phone: formatted });
  };


  useEffect(() => {
    const checkSession = async () => {
        const savedUser = localStorage.getItem("tree-master-user");
        const savedCode = localStorage.getItem("tree-master-code");

        if (savedUser && savedCode) {
            try {
                const isValid = await SettingsService.verifyAccessCode(savedCode);
                if (isValid) {
                    const parsedUser = JSON.parse(savedUser);
                    // [Security] Verify status is still approved
                    const currentUser = await UserService.getUser(parsedUser.id);
                    if (currentUser && currentUser.status === 'approved') {
                        onComplete(currentUser);
                        document.body.style.overflow = "unset";
                        return;
                    } else {
                        throw new Error("Account status changed or not found.");
                    }
                } else {
                    console.warn("Session expired: Access code changed by admin.");
                    alert("입장 코드가 변경되었습니다. 다시 로그인해주세요.");
                }
            } catch (e) {
                console.error("Session verification failed:", e);
                localStorage.removeItem("tree-master-user");
                localStorage.removeItem("tree-master-code");
            }
        }
        
        setIsOpen(true);
        document.body.style.overflow = "hidden";
    };

    checkSession();
  }, [onComplete]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Normalize phone for comparison (Remove hyphens)
    const normalizedPhone = formData.phone.replace(/-/g, '');

    // Validation
    if (isNewUser) {
        if (!formData.name || !formData.email || !normalizedPhone || !formData.accessCode) {
            alert("모든 정보를 입력해주세요.");
            return;
        }
    } else {
        if (!normalizedPhone || !formData.accessCode) {
            alert("휴대폰 번호와 입장 코드를 입력해주세요.");
            return;
        }
    }

    setLoading(true);

    try {
        // 1. Verify Access Code
        const isValid = await SettingsService.verifyAccessCode(formData.accessCode);
        if (!isValid) {
            alert("입장 코드가 올바르지 않습니다. (관리자에게 문의하세요)");
            setLoading(false);
            return;
        }

        // 2. Perform Action (Register vs Login) with normalized phone
        let user;
        if (isNewUser) {
            user = await UserService.getOrCreateUser(
                normalizedPhone, 
                formData.name, 
                formData.email
            );
        } else {
            user = await UserService.login(normalizedPhone);
        }
        
        // 3. Save Session
        localStorage.setItem("tree-master-user", JSON.stringify(user));
        localStorage.setItem("tree-master-code", formData.accessCode);

        setIsOpen(false);
        document.body.style.overflow = "unset";
        onComplete(user);
    } catch (error: any) {
        console.error("Authentication failed", error);
        alert(`${error.message || "오류가 발생했습니다."}`);
    } finally {
        setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-[#0a0b06]/95 backdrop-blur-md" />

      <div className="relative w-full max-w-sm bg-[#1e2210] border border-white/10 rounded-3xl p-8 shadow-2xl animate-in fade-in zoom-in duration-300">
        
        <div className="mx-auto size-14 bg-[#c4f20d]/20 rounded-2xl flex items-center justify-center mb-6">
            <Trees className="size-7 text-[#c4f20d]" />
        </div>

        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">환영합니다!</h2>
          <p className="text-white/60 text-sm">Tree Master 서비스를 이용하시려면<br/>정보를 입력해 주세요.</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex p-1 bg-white/5 rounded-xl mb-6">
            <button 
                onClick={() => setIsNewUser(false)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${!isNewUser ? 'bg-[#c4f20d] text-black shadow-lg' : 'text-white/40 hover:text-white'}`}
            >
                재입장
            </button>
            <button 
                onClick={() => setIsNewUser(true)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${isNewUser ? 'bg-[#c4f20d] text-black shadow-lg' : 'text-white/40 hover:text-white'}`}
            >
                신규 입장
            </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isNewUser && (
            <>
                <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                    <div className="relative">
                        <User className="absolute left-4 top-3.5 size-5 text-white/40" />
                        <Input 
                            placeholder="이름 (실명)" 
                            className="pl-12"
                            value={formData.name}
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            required={isNewUser}
                        />
                    </div>
                </div>

                <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                    <div className="relative">
                        <Mail className="absolute left-4 top-3.5 size-5 text-white/40" />
                        <Input 
                            placeholder="이메일" 
                            className="pl-12"
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                            required={isNewUser}
                        />
                    </div>
                </div>
            </>
          )}
          
          <div className="space-y-2">
            <div className="relative">
                <Phone className="absolute left-4 top-3.5 size-5 text-white/40" />
                <Input 
                    placeholder="휴대폰 번호 (010-0000-0000)" 
                    className="pl-12"
                    type="tel"
                    value={formData.phone}
                    onChange={handlePhoneChange}
                    required
                />
            </div>
          </div>

          <div className="space-y-2">
            <div className="relative">
                <KeyRound className="absolute left-4 top-3.5 size-5 text-[#c4f20d]" />
                <Input 
                    placeholder="입장 코드 (관리자 제공)" 
                    className="pl-12 border-[#c4f20d]/30 focus:border-[#c4f20d]"
                    value={formData.accessCode}
                    onChange={(e) => setFormData({...formData, accessCode: e.target.value})}
                    required
                />
            </div>
          </div>

          <Button 
            type="submit" 
            variant="primary" 
            className="w-full text-base h-14 mt-4"
            disabled={loading}
          >
            {loading ? "처리 중..." : (isNewUser ? "신규 등록 후 시작" : "확인 후 서비스 시작")}
          </Button>
        </form>
      </div>
    </div>
  );
}
