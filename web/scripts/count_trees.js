const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("❌ Missing Supabase credentials in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function count() {
  const { count, error } = await supabase
    .from('trees')
    .select('*', { count: 'exact', head: true });

  if (error) {
    console.error("❌ Error counting trees:", error.message);
  } else {
    console.log(`🌲 Total Trees in DB: ${count}`);
  }
  
  // Also list names
   const { data } = await supabase.from('trees').select('name, status');
   console.log("📋 List:", data.map(d => `${d.name} (${d.status})`).join(', '));
}

count();
