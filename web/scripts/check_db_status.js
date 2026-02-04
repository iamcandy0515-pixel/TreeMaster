/* eslint-disable */
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkDB() {
  console.log("🔍 Checking Database Status...");

  // 1. Check Row Count
  const { count, error: countError } = await supabase
    .from('trees')
    .select('*', { count: 'exact', head: true });

  if (countError) {
    console.error("❌ Error accessing table 'trees':", countError.message);
    return;
  }
  console.log(`✅ Table 'trees' exists. Total rows: ${count}`);

  // 2. Check for 'is_locked' column
  // We try to select the column. If it doesn't exist, it might not error but return null or error depending on mode.
  // Better way: try to select 'is_locked' from a single row.
  const { data, error: colError } = await supabase
    .from('trees')
    .select('id, name, is_locked')
    .limit(1);

  if (colError) {
    // If column doesn't exist, Supabase usually returns: "Could not find the 'is_locked' column of 'trees' in the schema cache" or similar PG error.
    console.log("⚠️ Column 'is_locked' check failed (Might not exist yet):", colError.message);
  } else if (data && data.length > 0) {
    console.log("✅ Column 'is_locked' exists! Sample value:", data[0].is_locked);
  } else {
    // Table empty or other issue
    console.log("ℹ️ Table accessed but empty, cannot verify column existence definitively via select.");
  }
}

checkDB();
