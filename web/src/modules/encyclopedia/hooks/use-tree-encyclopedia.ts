import { useState, useEffect, useMemo } from 'react';
import { TreeService } from '@/lib/tree-service';
import { Tree } from '@/types/db';

export function useTreeEncyclopedia() {
    const [trees, setTrees] = useState<Tree[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    useEffect(() => {
        const loadTrees = async () => {
            try {
                const data = await TreeService.getTreesForList();
                setTrees(data);
            } catch (e) {
                console.error("Failed to load trees", e);
            } finally {
                setLoading(false);
            }
        };
        loadTrees();
    }, []);

    const filteredTrees = useMemo(() => {
        return trees.filter(tree => 
            tree.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            tree.scientific_name?.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [trees, searchQuery]);

    return {
        trees: filteredTrees,
        loading,
        searchQuery,
        setSearchQuery,
        viewMode,
        setViewMode
    };
}
