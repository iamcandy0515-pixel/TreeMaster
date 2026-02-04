const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkProtocols() {
    const { data: trees, error } = await supabase
        .from('trees')
        .select('name, main_image_url')
        .limit(10);
    
    if (error) {
        console.error(error);
        return;
    }

    trees.forEach(t => {
        if (t.main_image_url) {
            console.log(`${t.name}: ${t.main_image_url.startsWith('https') ? '[HTTPS]' : '[HTTP]'} ${t.main_image_url}`);
        }
    });
}

checkProtocols();
