import React from 'react';
import { cn } from "@/lib/utils";
import { CheckCircle, Circle } from 'lucide-react';

export interface TreeItem {
  id: string | number;
  name: string;
  sciName?: string;
  status: 'completed' | 'pending';
}

interface DrawerTreeListProps {
  items: TreeItem[];
  onItemClick?: (id: string | number) => void;
}

export function DrawerTreeList({ items, onItemClick }: DrawerTreeListProps) {
  return (
    <div className="flex flex-col gap-1">
      {items.map((item) => (
        <div 
            key={item.id} 
            className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group"
            onClick={() => onItemClick?.(item.id)}
        >
          <div className={cn(
            "flex-shrink-0 size-10 rounded-lg flex items-center justify-center transition-colors",
            item.status === 'completed' 
                ? "bg-[#C4F20D]/20 text-[#C4F20D]" 
                : "border border-white/20 text-white/30"
          )}>
             {item.status === 'completed' ? (
                 <CheckCircle className="size-5" />
             ) : (
                 <Circle className="size-5" />
             )}
          </div>
          
          <div className="flex flex-col flex-1 min-w-0">
            <p className="text-white text-sm font-semibold truncate group-hover:text-[#C4F20D] transition-colors">{item.name}</p>
          </div>
          
          <span className={cn(
            "text-[10px] font-medium whitespace-nowrap",
             item.status === 'completed' ? "text-[#C4F20D]/70" : "text-white/30"
          )}>
            {item.status === 'completed' ? "학습 완료" : "학습 전"}
          </span>
        </div>
      ))}
    </div>
  );
}
