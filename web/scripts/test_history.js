const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkHistory() {
  console.log("🔍 Checking Trigger & History...");

  // 1. Check if history table exists
  const { error: tableError } = await supabase
    .from('tree_history')
    .select('id')
    .limit(1);

  if (tableError && tableError.code === '42P01') {
    console.error("❌ Table 'tree_history' does NOT exist.");
    return;
  }
  console.log("✅ Table 'tree_history' exists.");

  // 2. Test Trigger: Update a tree and see if history is created
  // Get a random tree
  const { data: tree } = await supabase.from('trees').select('id, name').limit(1).single();
  
  if (!tree) {
      console.log("ℹ️ No trees to test update on.");
      return;
  }

  console.log(`🧪 Testing update on tree: ${tree.name}`);
  
  // Update description temporarily
  const newDesc = `Trigger Test ${new Date().toISOString()}`;
  const { error: updateError } = await supabase
    .from('trees')
    .update({ description: newDesc })
    .eq('id', tree.id);

  if (updateError) {
      console.error("❌ Update failed:", updateError.message);
      return;
  }

  // Check history table for this record
  const { data: history, error: historyError } = await supabase
    .from('tree_history')
    .select('*')
    .eq('tree_id', tree.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (historyError) {
      console.log("⚠️ Updated tree, but no history found. Trigger might not be working.");
  } else {
      console.log("✅ History record created successfully!");
      console.log(`Snapshot Old:`, history.old_data.description);
      console.log(`Snapshot New:`, history.new_data.description);
  }
}

checkHistory();
