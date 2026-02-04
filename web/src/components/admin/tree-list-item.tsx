import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils'; // Assuming cn utility exists

export interface TreeListItemProps {
  id: string | number;
  name: string;
  sciName: string;
  status: 'published' | 'draft' | 'archived';
  updatedAt: string;
  imageUrl?: string;
  isSelected?: boolean;
  onSelect?: (checked: boolean) => void;
  onClick?: () => void;
}

export function TreeListItem({
  name,
  sciName,
  status,
  updatedAt,
  imageUrl,
  isSelected,
  onSelect,
  onClick
}: TreeListItemProps) {
  
  const statusConfig = {
    published: { variant: 'success', label: '게시됨' },
    draft: { variant: 'draft', label: '임시저장' },
    archived: { variant: 'destructive', label: '삭제됨' },
  } as const; // using 'as const' to infer literal types correctly

  const config = statusConfig[status] || statusConfig.draft;

  return (
    <div 
      className={cn(
        "flex items-center p-4 border-b border-slate-50 transition-colors cursor-pointer",
        isSelected ? "bg-emerald-50" : "hover:bg-slate-50"
      )}
      onClick={onClick}
    >
      <div className="mr-3" onClick={(e) => e.stopPropagation()}>
        <input 
          type="checkbox" 
          aria-label={`${name} 선택`}
          className="size-4 rounded border-white/20 bg-transparent text-[#c4f20d] focus:ring-[#c4f20d] focus:ring-offset-0 cursor-pointer"
          checked={isSelected}
          onChange={(e) => onSelect?.(e.target.checked)}
        />
      </div>
      
      <div 
        className="size-12 rounded-lg bg-cover bg-center mr-3 border border-white/10 bg-[#1e2210]" 
        style={{ backgroundImage: imageUrl ? `url(${imageUrl})` : undefined }}
      />
      
      <div className="flex-1 min-w-0">
        <p className="text-slate-800 font-semibold truncate text-sm">{name}</p>
        <p className="text-slate-400 text-xs truncate italic">{sciName}</p>
      </div>
      
      <div className="flex flex-col items-end gap-1.5 ml-2">
        <Badge variant={config.variant as any} className="text-[10px] px-2 py-0.5 h-auto">
          {config.label}
        </Badge>
        <span className="text-slate-300 text-[10px]">{updatedAt}</span>
      </div>
    </div>
  );
}
