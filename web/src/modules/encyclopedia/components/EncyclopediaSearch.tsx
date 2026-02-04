import React from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface EncyclopediaSearchProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}

export function EncyclopediaSearch({ value, onChange, placeholder }: EncyclopediaSearchProps) {
    return (
        <div className="relative group animate-in fade-in slide-in-from-top-2 duration-500">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-white/30 group-focus-within:text-[#C4F20D] transition-colors" />
            <Input 
                placeholder={placeholder || "이름 또는 학명으로 검색..."}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="bg-white/5 border-white/10 rounded-2xl pl-10 h-12 text-sm focus:border-[#C4F20D] transition-all shadow-inner"
            />
        </div>
    );
}
