const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("❌ Missing Supabase credentials");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// List of trees provided by user
const TREE_NAMES = [
  "가문비나무", "마가목", "은행나무",
  "가시나무", "매자나무", "음나무",
  "가죽나무", "물푸레나무", "이태리포플러",
  "감나무", "박달나무", "이팝나무",
  "거제수나무", "백합나무", "자작나무",
  "고로쇠나무", "버즘나무", "잣나무",
  "곰솔", "버지니아소나무", "전나무",
  "구상나무", "벚나무", "졸참나무",
  "굴참나무", "벽오동", "주목",
  "까마귀쪽나무", "복자기", "쪽동백",
  "꽝꽝나무", "분비나무", "참죽나무",
  "낙엽송", "비자나무", "채진목",
  "낙우송", "사스레피나무", "층층나무",
  "노각나무", "산딸나무", "칠엽수",
  "녹나무", "산벚나무", "편백",
  "느릅나무", "산수유", "피나무",
  "느티나무", "삼나무", "향나무",
  "다릅나무", "상수리나무", "호두나무",
  "단풍나무", "서어나무", "화살나무",
  "당단풍나무", "소나무", "황벽나무",
  "대추나무", "쉬나무", "황철나무",
  "동백나무", "스트로브잣나무", "황칠나무",
  "두릅나무", "아왜나무", "회화나무",
  "들메나무", "오동나무", "후박나무",
  "때죽나무", "오리나무",
  "리기테타소나무", "옻나무"
];

async function seedMassive() {
  console.log("🔥 Clearing existing trees...");
  // Delete all rows in trees table (cascade will handle sections)
  const { error: deleteError } = await supabase.from('trees').delete().neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all
  
  if (deleteError) console.error("Error clearing DB:", deleteError);
  else console.log("✅ DB Cleared.");

  console.log(`🌱 Seeding ${TREE_NAMES.length} trees...`);

  // Prepare batch data
  const batchData = TREE_NAMES.map(name => ({
    name: name,
    scientific_name: "Scientific name placeholder", // Will need real data later
    status: 'published',
    description: `${name}에 대한 설명입니다.`,
    main_image_url: `https://placehold.co/600x800/1a1a1a/FFF?text=${encodeURIComponent(name)}`
  }));

  const { data, error } = await supabase
    .from('trees')
    .insert(batchData)
    .select();

  if (error) {
    console.error("❌ Failed to insert batch:", error);
  } else {
    console.log(`✨ Successfully inserted ${data.length} trees!`);
  }
}

seedMassive();
