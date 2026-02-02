const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });
const pineData = require('./template_pine');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function seedTrees() {
  console.log("🌲 Seeding Tree Data Set...");

  // Support both single object and array
  const treeList = Array.isArray(pineData) ? pineData : [pineData];

  for (const treeData of treeList) {
      console.log(`\nProcessing: ${treeData.basicInfo.name}...`);
      
      // 1. Check existing tree by name
      let treeId = null;
      
      const { data: existingTree } = await supabase
        .from('trees')
        .select('id')
        .eq('name', treeData.basicInfo.name)
        .single();

      if (existingTree) {
          // Update
          const { data: updated, error: updateError } = await supabase
              .from('trees')
              .update(treeData.basicInfo)
              .eq('id', existingTree.id)
              .select()
              .single();
              
          if (updateError) {
              console.error(`❌ [${treeData.basicInfo.name}] Update Failed:`, updateError.message);
              continue;
          }
          treeId = updated.id;
          console.log(`✅ Tree Updated: ${updated.name} (${updated.id})`);
      } else {
          // Insert
          const { data: inserted, error: insertError } = await supabase
              .from('trees')
              .insert(treeData.basicInfo)
              .select()
              .single();

          if (insertError) {
              console.error(`❌ [${treeData.basicInfo.name}] Insert Failed:`, insertError.message);
              continue;
          }
          treeId = inserted.id;
          console.log(`✅ Tree Created: ${inserted.name} (${inserted.id})`);
      }
      
      const tree = { id: treeId }; // Wrap for consistency with next steps
    
      // 2. Upsert Sections
      for (const sec of treeData.sections) {
          // Note: In new format, we might want to save even disabled ones? 
          // But let's keep logic: if enabled or has content. 
          // actually schema allows saving regardless. Let's just save valid sections.
          
          if (!sec.is_enabled && !sec.content) continue; 
    
          const sectionPayload = {
              tree_id: tree.id,
              section_type: sec.section_type,
              content: sec.content,
              image_url: sec.image_url,
              is_enabled: sec.is_enabled
          };
    
          const { error: secError } = await supabase
            .from('tree_sections')
            .upsert(sectionPayload, { onConflict: 'tree_id, section_type' });
    
          if (secError) {
              console.error(`   ⚠️ Section ${sec.section_type} failed:`, secError.message);
          }
      }
  }
  console.log("\n✨ All trees processed!");
}

seedTrees();
