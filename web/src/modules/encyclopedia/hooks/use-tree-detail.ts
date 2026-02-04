import { useState, useEffect } from 'react';
import { TreeService } from '@/lib/tree-service';
import { TreeDetail } from '@/types/db';

export function useTreeDetail(id: string) {
    const [tree, setTree] = useState<TreeDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;
        
        const loadTree = async () => {
            try {
                const data = await TreeService.getTreeById(id);
                setTree(data);
            } catch (e) {
                console.error("Failed to load tree detail", e);
            } finally {
                setLoading(false);
            }
        };
        
        loadTree();
    }, [id]);

    return {
        tree,
        loading
    };
}
