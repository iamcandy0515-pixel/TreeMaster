import { useState, useEffect } from 'react';
import { TreeService } from '@/lib/tree-service';
import { TreeDetail, SectionType } from '@/types/db';
import { resizeImageTo200, fetchImageAsBlob } from '@/lib/image-utils';

export interface SourcingCategory {
    id: SectionType | 'main';
    label: string;
    description: string;
}

export const CATEGORIES: SourcingCategory[] = [
    { id: 'main', label: '대표', description: '수목의 전체 수형이나 특징적 모습' },
    { id: 'leaf', label: '잎', description: '잎의 모양, 배열, 거치 등' },
    { id: 'bark', label: '수피', description: '나무껍질의 질감과 무늬' },
    { id: 'flower', label: '꽃', description: '꽃의 색상과 형태' },
    { id: 'fruit', label: '열매', description: '열매나 종자의 모양' },
    { id: 'winter_bud', label: '겨울눈', description: '가을/겨울철 눈의 형태' }
];

export function useSourcing() {
    // State
    const [trees, setTrees] = useState<TreeDetail[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    
    // Selection State
    const [selectedTree, setSelectedTree] = useState<TreeDetail | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<SourcingCategory | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null); // New: For 2-step selection
    
    // Web Search State
    const [searchResults, setSearchResults] = useState<{url: string, source: string}[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    
    // UI Feedback
    const [statusMessage, setStatusMessage] = useState({ text: '', type: 'info' as 'info' | 'success' | 'error' });

    // 1. Initial Load
    useEffect(() => {
        loadTrees();
    }, []);

    const loadTrees = async () => {
        try {
            setLoading(true);
            const data = await TreeService.getAllTrees();
            // Load details for accurate counts (in a real app, optimize this to use count aggregation)
            const detailedTrees = await Promise.all(data.map(async t => {
                 return await TreeService.getTreeById(t.id);
            }));
            setTrees(detailedTrees.filter(t => t !== null) as TreeDetail[]);
        } catch (error) {
            console.error(error);
            setStatusMessage({ text: '데이터 로드 실패', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    // 2. Business Logic Handlers
    const handleSelectTree = (tree: TreeDetail) => {
        setSelectedTree(tree);
        setStatusMessage({ text: `[${tree.name}] 수목을 선택했습니다.`, type: 'info' });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleWebSearch = async (category: SourcingCategory) => {
        if (!selectedTree) return;
        setSelectedCategory(category);
        setPreviewUrl(null);
        
        try {
            setIsSearching(true);
            setSearchResults([]);
            
            const searchTerm = `${selectedTree.name} ${category.label}`;
            const response = await fetch(`/api/admin/search-images?q=${encodeURIComponent(searchTerm)}&name=${encodeURIComponent(selectedTree.name)}&sciName=${encodeURIComponent(selectedTree.scientific_name || '')}`);
            
            if (!response.ok) throw new Error('Search failed');
            
            const data = await response.json();
            setSearchResults(data.results || []);
            
            if (data.results && data.results.length > 0) {
                setStatusMessage({ text: `${category.label} 검색 결과 ${data.results.length}개를 불러왔습니다.`, type: 'info' });
            } else {
                setStatusMessage({ text: '검색 결과가 없습니다.', type: 'error' });
            }
        } catch (error) {
            console.error('Search error:', error);
            setStatusMessage({ text: '웹 검색 실패', type: 'error' });
        } finally {
            setIsSearching(false);
        }
    };

    const handleImageSelect = async (imageUrl: string) => {
        if (!selectedTree || !selectedCategory) return;

        try {
            setLoading(true);
            setStatusMessage({ text: '이미지 가공 및 업로드 중...', type: 'info' });

            // A. Fetch & Resize
            const blob = await fetchImageAsBlob(imageUrl);
            const file = new File([blob], 'resized.webp', { type: 'image/webp' });
            const resizedBlob = await resizeImageTo200(file);
            
            // Naming Convention: TreeName_Category.webp
            const finalFileName = `${selectedTree.name}_${selectedCategory.label}.webp`;
            const finalFile = new File([resizedBlob], finalFileName, { type: 'image/webp' });

            // B. Upload
            const publicUrl = await TreeService.uploadImage(finalFile);

            // C. Update DB
            if (selectedCategory.id === 'main') {
                await TreeService.saveTree({ id: selectedTree.id, main_image_url: publicUrl });
            } else {
                await TreeService.saveSection({
                    tree_id: selectedTree.id,
                    section_type: selectedCategory.id as SectionType,
                    image_url: publicUrl,
                    is_enabled: true
                });
            }

            // D. Refresh State
            const updatedTree = await TreeService.getTreeByName(selectedTree.name);
            setSelectedTree(updatedTree); // Update current view
            
            // Update list view cache as well
            setTrees(prev => prev.map(t => t.id === updatedTree!.id ? updatedTree! : t));

            setSearchResults([]);
            setSelectedCategory(null);
            setPreviewUrl(null);
            setStatusMessage({ text: `${selectedCategory.label} 등록이 완료되었습니다.`, type: 'success' });

        } catch (error) {
            console.warn("Image select failed:", error);
            const msg = error instanceof Error ? error.message : "알 수 없는 오류";
            setStatusMessage({ text: `이미지 처리 실패: ${msg}`, type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const clearSelection = () => {
        setSelectedTree(null);
        setSelectedCategory(null);
        setSearchResults([]);
        setStatusMessage({ text: '', type: 'info' });
    };

    const clearSearch = () => {
        setSelectedCategory(null);
        setSearchResults([]);
    };

    // Filter Logic
    const filteredTrees = trees.filter(t => 
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.scientific_name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return {
        // State
        loading,
        searchQuery,
        trees: filteredTrees, // Return filtered
        selectedTree,
        selectedCategory,
        searchResults,
        isSearching,
        statusMessage,
        previewUrl,
        
        // Actions
        setSearchQuery,
        handleSelectTree,
        handleWebSearch,
        handleImageSelect,
        setPreviewUrl,
        clearSelection,
        clearSearch
    };
}
