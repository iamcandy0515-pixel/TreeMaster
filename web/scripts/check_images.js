const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkImages() {
    const { data: trees, error } = await supabase
        .from('trees')
        .select('name, main_image_url, id')
        .limit(5);
    
    if (error) {
        console.error(error);
        return;
    }

    console.log("--- Tree Images ---");
    trees.forEach(t => {
        console.log(`- ${t.name}: ${t.main_image_url}`);
    });

    const { data: sections } = await supabase
        .from('tree_sections')
        .select('tree_id, section_type, image_url')
        .limit(10);
    
    console.log("\n--- Section Images ---");
    sections?.forEach(s => {
        if (s.image_url) {
            console.log(`- ${s.tree_id} [${s.section_type}]: ${s.image_url}`);
        }
    });
}

checkImages();
