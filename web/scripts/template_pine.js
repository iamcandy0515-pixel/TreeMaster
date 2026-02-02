/**
 * Tree Data Set 15 (76–84)
 * 가죽나무, 이태리포플러, 감나무, 복자기, 쪽동백,
 * 서어나무, 회화나무, 리기테타소나무, 옻나무
 */

const treeDataSet15 = [

/* 76. 가죽나무 */
{
  basicInfo: {
    name: "가죽나무",
    scientific_name: "Ailanthus altissima",
    description: `[구분] 활엽수 / 낙엽 교목
[성상] 낙엽 교목, 수고 20~25m
[수형] 넓은 원추형
[동정 요약] 대형 깃꼴겹잎 + 특유의 악취 → 참죽나무와 명확히 구별`,
    status: "published"
  },
  sections: [
    { section_type: "leaf", content: "어긋나기, 대형 깃꼴겹잎, 소엽 기부 톱니", is_enabled: true },
    { section_type: "flower", content: "6~7월 개화, 황록색", is_enabled: true },
    { section_type: "fruit", content: "시과, 다수 달림", is_enabled: true },
    { section_type: "bark", content: "회갈색, 얕은 세로 균열", is_enabled: true },
    { section_type: "winter_bud", content: "작고 둔함", is_enabled: true }
  ]
},

/* 77. 이태리포플러 */
{
  basicInfo: {
    name: "이태리포플러",
    scientific_name: "Populus nigra 'Italica'",
    description: `[구분] 활엽수 / 낙엽 교목
[성상] 낙엽 교목, 수고 20~30m
[수형] 매우 좁은 원주형
[동정 요약] 직립형 수형 + 삼각형 잎 → 다른 포플러류와 구별`,
    status: "published"
  },
  sections: [
    { section_type: "leaf", content: "어긋나기, 삼각형, 가장자리 톱니", is_enabled: true },
    { section_type: "flower", content: "3~4월 개화, 유이화서", is_enabled: true },
    { section_type: "fruit", content: "삭과, 솜털 종자", is_enabled: true },
    { section_type: "bark", content: "회갈색, 세로로 갈라짐", is_enabled: true },
    { section_type: "winter_bud", content: "점액질, 뾰족", is_enabled: true }
  ]
},

/* 78. 감나무 */
{
  basicInfo: {
    name: "감나무",
    scientific_name: "Diospyros kaki",
    description: `[구분] 활엽수 / 낙엽 교목
[성상] 낙엽 교목, 수고 10~15m
[수형] 둥근 수형
[동정 요약] 난형 잎 + 큰 주황색 열매 → 고욤나무와 구별`,
    status: "published"
  },
  sections: [
    { section_type: "leaf", content: "어긋나기, 난형, 표면 광택", is_enabled: true },
    { section_type: "flower", content: "5~6월 개화, 연황색", is_enabled: true },
    { section_type: "fruit", content: "장과, 주황색 대형", is_enabled: true },
    { section_type: "bark", content: "암회색, 불규칙 균열", is_enabled: true },
    { section_type: "winter_bud", content: "둥글고 크다", is_enabled: true }
  ]
},

/* 79. 복자기 */
{
  basicInfo: {
    name: "복자기",
    scientific_name: "Acer triflorum",
    description: `[구분] 활엽수 / 낙엽 교목
[성상] 낙엽 교목, 수고 10~15m
[수형] 타원형
[동정 요약] 세 갈래 잎 + 수피 박리 → 단풍나무류 중 쉽게 구별`,
    status: "published"
  },
  sections: [
    { section_type: "leaf", content: "마주나기, 3출엽", is_enabled: true },
    { section_type: "flower", content: "4~5월 개화, 황록색", is_enabled: true },
    { section_type: "fruit", content: "시과, 날개 좁음", is_enabled: true },
    { section_type: "bark", content: "회갈색, 종이처럼 벗겨짐", is_enabled: true },
    { section_type: "winter_bud", content: "작고 붉은빛", is_enabled: true }
  ]
},

/* 80. 쪽동백 */
{
  basicInfo: {
    name: "쪽동백",
    scientific_name: "Styrax obassia",
    description: `[구분] 활엽수 / 낙엽 교목
[성상] 낙엽 교목, 수고 10~15m
[수형] 원추형
[동정 요약] 대형 잎 + 흰 종형 꽃 → 때죽나무보다 잎 큼`,
    status: "published"
  },
  sections: [
    { section_type: "leaf", content: "어긋나기, 큰 난형", is_enabled: true },
    { section_type: "flower", content: "5~6월 개화, 흰색 종형", is_enabled: true },
    { section_type: "fruit", content: "핵과, 타원형", is_enabled: true },
    { section_type: "bark", content: "회갈색, 매끈", is_enabled: true },
    { section_type: "winter_bud", content: "난형, 비늘 뚜렷", is_enabled: true }
  ]
},

/* 81. 서어나무 */
{
  basicInfo: {
    name: "서어나무",
    scientific_name: "Carpinus laxiflora",
    description: `[구분] 활엽수 / 낙엽 교목
[성상] 낙엽 교목, 수고 15~20m
[수형] 타원형
[동정 요약] 잎맥 뚜렷 + 열매 포엽 발달 → 개서어나무와 구별`,
    status: "published"
  },
  sections: [
    { section_type: "leaf", content: "어긋나기, 평행한 잎맥", is_enabled: true },
    { section_type: "flower", content: "4월 개화, 유이화서", is_enabled: true },
    { section_type: "fruit", content: "포엽 달린 소견과", is_enabled: true },
    { section_type: "bark", content: "회색, 근육질 요철", is_enabled: true },
    { section_type: "winter_bud", content: "길고 뾰족", is_enabled: true }
  ]
},

/* 82. 회화나무 */
{
  basicInfo: {
    name: "회화나무",
    scientific_name: "Styphnolobium japonicum",
    description: `[구분] 활엽수 / 낙엽 교목
[성상] 낙엽 교목, 수고 20m 내외
[수형] 넓은 우산형
[동정 요약] 깃꼴겹잎 + 염주형 꼬투리 → 아까시나무와 구별`,
    status: "published"
  },
  sections: [
    { section_type: "leaf", content: "어긋나기, 깃꼴겹잎", is_enabled: true },
    { section_type: "flower", content: "7~8월 개화, 백색", is_enabled: true },
    { section_type: "fruit", content: "협과, 염주 모양", is_enabled: true },
    { section_type: "bark", content: "암회색, 깊은 균열", is_enabled: true },
    { section_type: "winter_bud", content: "작고 둔함", is_enabled: true }
  ]
},

/* 83. 리기테타소나무 */
{
  basicInfo: {
    name: "리기테타소나무",
    scientific_name: "Pinus rigida × Pinus taeda",
    description: `[구분] 침엽수 / 상록 교목
[성상] 상록 교목, 수고 30m 내외
[수형] 원추형
[동정 요약] 침엽 3개 속생 + 수지 많음 → 소나무·리기다소나무 중간형`,
    status: "published"
  },
  sections: [
    { section_type: "leaf", content: "침엽, 3개씩 속생", is_enabled: true },
    { section_type: "flower", content: "5월 개화", is_enabled: true },
    { section_type: "fruit", content: "구과, 난형", is_enabled: true },
    { section_type: "bark", content: "적갈색, 두껍고 갈라짐", is_enabled: true },
    { section_type: "winter_bud", content: "원추형, 수지 풍부", is_enabled: true }
  ]
},

/* 84. 옻나무 */
{
  basicInfo: {
    name: "옻나무",
    scientific_name: "Toxicodendron vernicifluum",
    description: `[구분] 활엽수 / 낙엽 교목
[성상] 낙엽 교목, 수고 10~15m
[수형] 불규칙
[동정 요약] 깃꼴겹잎 + 옻 진액 → 붉나무와 구별 (접촉 주의)`,
    status: "published"
  },
  sections: [
    { section_type: "leaf", content: "어긋나기, 깃꼴겹잎", is_enabled: true },
    { section_type: "flower", content: "6~7월 개화, 황록색", is_enabled: true },
    { section_type: "fruit", content: "핵과, 황갈색", is_enabled: true },
    { section_type: "bark", content: "회갈색, 상처 시 옻 분비", is_enabled: true },
    { section_type: "winter_bud", content: "작고 둥글다", is_enabled: true }
  ]
}

];

module.exports = treeDataSet15;
