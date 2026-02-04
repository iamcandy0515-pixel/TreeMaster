/* eslint-disable */
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load env vars
const envPath = path.resolve(__dirname, '../env.local');
const envConfig = dotenv.parse(fs.readFileSync(envPath));

const supabaseUrl = envConfig.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = envConfig.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkStatus() {
    console.log('--- Supabase 수목 데이터 동기화 현황 ---');
    
    // 1. Get all trees that have an image (considered synced in some way)
    const { data: trees, error: treeError } = await supabase
        .from('trees')
        .select('id, name, main_image_url')
        .order('name');

    if (treeError) {
        console.error('Error fetching trees:', treeError);
        return;
    }

    const syncedTrees = trees.filter(t => t.main_image_url && !t.main_image_url.includes('placehold.co'));
    
    // 2. Get sections
    const { data: sections, error: secError } = await supabase
        .from('tree_sections')
        .select('tree_id, section_type');

    if (secError) {
        console.error('Error fetching sections:', secError);
        return;
    }

    // Map sections to trees
    const treeMap = {};
    trees.forEach(t => {
        treeMap[t.id] = {
            name: t.name,
            hasMain: t.main_image_url && !t.main_image_url.includes('placehold.co'),
            sections: []
        };
    });

    sections.forEach(s => {
        if (treeMap[s.tree_id]) {
            treeMap[s.tree_id].sections.push(s.section_type);
        }
    });

    const withMain = Object.values(treeMap).filter(t => t.hasMain);
    const withSections = Object.values(treeMap).filter(t => t.sections.length > 0);
    const activeList = Object.values(treeMap).filter(t => t.hasMain || t.sections.length > 0);

    const { data: sampleSec } = await supabase.from('tree_sections').select('image_url').limit(1).single();

    console.log(`\n총 데이터베이스 레코드: ${trees.length}건`);
    console.log(`대표이미지 동기화: ${withMain.length}건`);
    console.log(`섹션 데이터 보유: ${withSections.length}건`);
    console.log(`샘플 섹션 이미지 URL: ${sampleSec?.image_url || '없음'}`);
    console.log(`전체 동기화 수목: ${activeList.length}건`);
    
    console.log('\n--- 대표이미지 보유 수목 ---');
    withMain.forEach(t => console.log(`- ${t.name}`));

    console.log('\n--- 검색된 모든 동기화 대상 수목 ---');
    
    const names = activeList.map(t => t.name);
    console.log(names.join(', '));
}

checkStatus();
