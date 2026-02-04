const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkFirstTree() {
    // This replicates the logic in ResultPage:
    // (await TreeService.getAllTrees())[0]?.id
    const { data: trees, error } = await supabase
        .from('trees')
        .select('*')
        .order('created_at', { ascending: true }) // Assuming getAllTrees doesn't specify order, it might be creation order
        .limit(1);
    
    if (error) {
        console.error(error);
        return;
    }

    if (!trees || trees.length === 0) {
        console.log("No trees found in DB");
        return;
    }

    const tree = trees[0];
    console.log(`--- First Tree Profile ---`);
    console.log(`ID: ${tree.id}`);
    console.log(`Name: ${tree.name}`);
    console.log(`Main Image URL: ${tree.main_image_url}`);

    const { data: sections } = await supabase
        .from('tree_sections')
        .select('*')
        .eq('tree_id', tree.id);
    
    console.log("\n--- Sections ---");
    sections?.forEach(s => {
        console.log(`[${s.section_type}]: ${s.image_url}`);
    });
}

checkFirstTree();
