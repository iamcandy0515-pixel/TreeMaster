const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function scanBadUrls() {
    const { data: trees } = await supabase.from('trees').select('name, main_image_url');
    trees.forEach(t => {
        if (t.main_image_url && t.main_image_url.includes(' ')) {
            console.log(`BAD URL FOUND in tree [${t.name}]: "${t.main_image_url}"`);
        }
    });

    const { data: sections } = await supabase.from('tree_sections').select('tree_id, image_url');
    sections.forEach(s => {
        if (s.image_url && s.image_url.includes(' ')) {
            console.log(`BAD URL FOUND in section [${s.tree_id}]: "${s.image_url}"`);
        }
    });
}

scanBadUrls();
