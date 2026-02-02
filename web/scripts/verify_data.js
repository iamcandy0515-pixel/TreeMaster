const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function verify() {
    console.log("🔍 Verifying Tree Data...");

    // Total Count
    const { count, error: countError } = await supabase
        .from('trees')
        .select('*', { count: 'exact', head: true });
    
    if (countError) {
        console.error("❌ Failed to get tree count:", countError.message);
    } else {
        console.log(`📊 Total Trees in DB: ${count}`);
    }

    // Check Tree #71 (들메나무)
    const targetName = "들메나무";
    const { data: tree, error: treeError } = await supabase
        .from('trees')
        .select(`
            *,
            tree_sections (*)
        `)
        .eq('name', targetName)
        .single();

    if (treeError) {
        console.error(`❌ Failed to find [${targetName}]:`, treeError.message);
    } else {
        console.log(`✅ Found [${tree.name}] (ID: ${tree.id})`);
        console.log(`   - Scientific Name: ${tree.scientific_name}`);
        console.log(`   - Sections Found: ${tree.tree_sections.length}`);
        tree.tree_sections.forEach(s => {
            console.log(`     > [${s.section_type}] Content: ${s.content.substring(0, 30)}...`);
        });
    }
}

verify();
