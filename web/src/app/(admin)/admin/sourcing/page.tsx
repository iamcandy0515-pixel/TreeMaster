"use client";

import React from 'react';
import { useSourcing } from '@/modules/admin/hooks/useSourcing';
import { SourcingHeader } from '@/modules/admin/components/sourcing/SourcingHeader';
import { TreeGrid } from '@/modules/admin/components/sourcing/TreeGrid';
import { SourcingWorkspace } from '@/modules/admin/components/sourcing/SourcingWorkspace';

export default function AdminSourcingPage() {
    const {
        // State
        loading,
        searchQuery,
        trees,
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
    } = useSourcing();

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-700">
            {/* 1. Header & Search Area */}
            <SourcingHeader 
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedTree={selectedTree}
                onClearSelection={clearSelection}
                statusMessage={statusMessage}
            />

            {/* 2. Content Area */}
            {selectedTree ? (
                <SourcingWorkspace 
                    tree={selectedTree}
                    selectedCategory={selectedCategory}
                    searchResults={searchResults}
                    isSearching={isSearching}
                    statusMessage={statusMessage}
                    previewUrl={previewUrl}
                    onWebSearch={handleWebSearch}
                    onImageSelect={handleImageSelect}
                    onPreviewSelect={setPreviewUrl}
                    onClearSearch={clearSearch}
                />
            ) : (
                <TreeGrid 
                    loading={loading}
                    trees={trees}
                    onSelect={handleSelectTree}
                />
            )}
        </div>
    );
}
