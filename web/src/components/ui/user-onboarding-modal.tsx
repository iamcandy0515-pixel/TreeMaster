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

export type UserInfo = DBUser; // Re-export for compatibility

export function UserOnboardingModal({ onComplete }: UserOnboardingModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    accessCode: "",
  });


  useEffect(() => {
    const savedUser = localStorage.getItem("tree-master-user");
    if (savedUser) {
        onComplete(JSON.parse(savedUser));
    } else {
        setIsOpen(true);
        document.body.style.overflow = "hidden";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.accessCode) {
        alert("모든 정보를 입력해주세요.");
        return;
    }

    setLoading(true);

    // Dynamic Verification
    try {
        const isValid = await SettingsService.verifyAccessCode(formData.accessCode);
        if (!isValid) {
            alert("입장 코드가 올바르지 않습니다. (관리자에게 문의하세요)");
            setLoading(false);
            return;
        }

        const user = await UserService.getOrCreateUser(
            formData.phone, 
            formData.name, 
            formData.email
        );
        
        // Save to LocalStorage & Complete
        localStorage.setItem("tree-master-user", JSON.stringify(user));
        setIsOpen(false);
        document.body.style.overflow = "unset";
        onComplete(user);
    } catch (error: any) {
        console.error("Login failed", error);
        alert(`로그인에 실패했습니다: ${error.message || JSON.stringify(error)}`);
    } finally {
        setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-[#0a0b06]/95 backdrop-blur-md" />

      {/* Modal Content */}
      <div className="relative w-full max-w-sm bg-[#1e2210] border border-white/10 rounded-3xl p-8 shadow-2xl animate-in fade-in zoom-in duration-300">
        
        {/* Header Icon */}
        <div className="mx-auto size-16 bg-[#c4f20d]/20 rounded-2xl flex items-center justify-center mb-6">
            <Trees className="size-8 text-[#c4f20d]" />

        </div>

        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-white mb-2">환영합니다!</h2>
          <p className="text-white/60 text-sm">
            서비스 이용을 위해<br/>최소한의 정보를 입력해주세요.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <div className="relative">
                <User className="absolute left-4 top-3.5 size-5 text-white/40" />
                <Input 
                    placeholder="이름 (실명)" 
                    className="pl-12"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                />
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="relative">
                <Phone className="absolute left-4 top-3.5 size-5 text-white/40" />
                <Input 
                    placeholder="전화번호 (010-0000-0000)" 
                    className="pl-12"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    required
                />
            </div>
          </div>

          <div className="space-y-2">
            <div className="relative">
                <Mail className="absolute left-4 top-3.5 size-5 text-white/40" />
                <Input 
                    placeholder="이메일" 
                    className="pl-12"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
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
            className="w-full text-base h-14 mt-6"
            disabled={loading}
          >
            {loading ? "처리 중..." : "시작하기"}
          </Button>
        </form>

      </div>
    </div>
  );
}
