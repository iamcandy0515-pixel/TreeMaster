const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkJson() {
    const { data: trees } = await supabase.from('trees').select('*').limit(1);
    console.log(JSON.stringify(trees, null, 2));
    
    const { data: sections } = await supabase.from('tree_sections').select('*').eq('tree_id', trees[0].id);
    console.log(JSON.stringify(sections, null, 2));
}

checkJson();
