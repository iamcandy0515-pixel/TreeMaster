const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkFirstTreeDetailed() {
    const { data: trees, error } = await supabase
        .from('trees')
        .select('*')
        .order('created_at', { ascending: true })
        .limit(1);
    
    if (error || !trees || trees.length === 0) {
        console.error(error || "No trees");
        return;
    }

    const t = trees[0];
    console.log(`TREE: ${t.name} (${t.id})`);
    console.log(`URL: ${t.main_image_url}`);

    const { data: sections } = await supabase
        .from('tree_sections')
        .select('*')
        .eq('tree_id', t.id);
    
    sections?.forEach(s => {
        console.log(`SEC [${s.section_type}]: ${s.image_url}`);
    });
}

checkFirstTreeDetailed();
