
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: './.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Error: Supabase environment variables missing.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const SEED_TREES = [
  {
    name: "소나무",
    scientific_name: "Pinus densiflora",
    status: "published",
    main_image_url: "https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=800&q=80",
    description: "한국을 대표하는 상록침엽교목으로 줄기가 붉은색을 띠며, 잎은 2개씩 뭉쳐난다.",
    sections: [
      { type: 'leaf', content: "잎은 바늘 모양이며 2개씩 뭉쳐 납니다. 길이는 8~14cm 정도이며 비틀립니다.", img: "https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=800&q=80" },
      { type: 'bark', content: "수피는 붉은색을 띠며 거북이 등처럼 갈라집니다.", img: "https://images.unsplash.com/photo-1621262607996-3db21123479d?auto=format&fit=crop&w=800&q=80" },
    ]
  },
  {
    name: "느티나무",
    scientific_name: "Zelkova serrata",
    status: "published",
    main_image_url: "https://images.unsplash.com/photo-1596326088283-793548e64c05?auto=format&fit=crop&w=800&q=80",
    description: "마을 어귀 정자나무로 많이 심는 낙엽활엽교목. 수피는 비늘처럼 벗겨진다.",
    sections: [
        { type: 'leaf', content: "잎은 타원형이며 가장자리에 톱니가 있습니다.", img: "https://images.unsplash.com/photo-1596326088283-793548e64c05?auto=format&fit=crop&w=800&q=80" }
    ]
  },
  {
    name: "단풍나무",
    scientific_name: "Acer palmatum",
    status: "published",
    main_image_url: "https://images.unsplash.com/photo-1517409476719-755dabc563ce?auto=format&fit=crop&w=800&q=80",
    description: "가을에 붉게 물드는 대표적인 낙엽활엽소교목. 잎은 손바닥 모양으로 5~7개로 갈라진다.",
    sections: [
        { type: 'leaf', content: "잎은 손바닥 모양으로 5-7갈래로 깊게 갈라집니다.", img: "https://images.unsplash.com/photo-1517409476719-755dabc563ce?auto=format&fit=crop&w=800&q=80" }
    ]
  },
  {
    name: "왕벚나무",
    scientific_name: "Prunus yedoensis",
    status: "draft",
    main_image_url: "https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=800&q=80",
    description: "봄에 화려한 꽃을 피우는 낙엽활엽교목. 제주도가 자생지이다.",
    sections: [
         { type: 'flower', content: "4월경 잎보다 먼저 흰색 또는 연한 홍색의 꽃이 핍니다.", img: "https://images.unsplash.com/photo-1522383225653-ed111181a951?auto=format&fit=crop&w=800&q=80" }
    ]
  }
];

async function seed() {
  console.log("🌱 Starting seed...");

  for (const t of SEED_TREES) {
    // 1. Insert Tree (Retry with standard insert if upsert fails, or rely on correct schema)
    // IMPORTANT: Make sure 'name' column has UNIQUE constraint for upsert to work
    const { data: existingTree } = await supabase.from('trees').select('id').eq('name', t.name).single();
    
    let tree;
    
    if (existingTree) {
        console.log(`ℹ️ Tree ${t.name} covers exist, updating...`);
        const { data, error } = await supabase.from('trees').update({
             scientific_name: t.scientific_name,
             status: t.status,
             main_image_url: t.main_image_url,
             description: t.description
        }).eq('id', existingTree.id).select().single();
        if(error) { console.error(error); continue; }
        tree = data;
    } else {
        const { data, error } = await supabase.from('trees').insert({
             name: t.name, 
             scientific_name: t.scientific_name,
             status: t.status,
             main_image_url: t.main_image_url,
             description: t.description
        }).select().single();
        if(error) { console.error(error); continue; }
        tree = data;
    }

    console.log(`✅ Inserted tree: ${t.name} (${tree.id})`);

    // 2. Insert Sections
    if (t.sections && t.sections.length > 0) {
        for (const s of t.sections) {
            const { error: secError } = await supabase
                .from('tree_sections')
                .upsert({
                    tree_id: tree.id,
                    section_type: s.type,
                    content: s.content,
                    image_url: s.img,
                    is_enabled: true
                }, { onConflict: 'tree_id, section_type' }); // Ensure unique section per tree

            if (secError) console.error(`   ⚠️ Failed section ${s.type}:`, secError);
        }
        console.log(`   Detailed sections added.`);
    }
  }

  console.log("✨ Seed completed!");
}

seed();
