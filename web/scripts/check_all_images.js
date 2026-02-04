const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkAllImages() {
    const { data: trees, error } = await supabase
        .from('trees')
        .select('*');
    
    if (error) {
        console.error(error);
        return;
    }

    console.log(`--- Checking ${trees.length} Trees ---`);
    trees.forEach(t => {
        if (t.main_image_url) {
            try {
                const url = new URL(t.main_image_url);
                console.log(`[OK] ${t.name}: ${url.hostname}`);
            } catch(e) {
                console.log(`[BAD URL] ${t.name}: ${t.main_image_url}`);
            }
        } else {
            console.log(`[MISSING] ${t.name}`);
        }
    });
}

checkAllImages();
