# 수목 데이터 생성 프롬프트 (LLM용)

이 프롬프트를 복사하여 ChatGPT(o1/4o)나 Claude에게 전달하면, `template_pine.js`와 동일한 형식의 JSON 데이터를 대량으로 생성할 수 있습니다.

---

**[프롬프트 내용]**

당신은 식물학 데이터 엔지니어입니다.
아래에 제공된 **JSON 데이터 구조**를 분석하고, 요청한 수목(나무)들에 대해 동일한 형식의 데이터셋을 생성해주세요.

**[요청 사항]**

1. 제공된 **예시 포맷(`template_pine.js`)을 엄격히 준수**하세요. (배열 `[]` 안에 객체 `{}` 나열)
2. `description` 필드에는 반드시 `[구분]`, `[성상]`, `[수형]`, `[동정 포인트]` 태그를 사용하여 줄바꿈 포맷을 지켜주세요.
3. `sections` 배열에는 `leaf`, `flower`, `fruit`, `bark`, `winter_bud` 5가지 타입을 모두 포함해야 합니다. (정보가 없으면 내용을 비우거나 `is_enabled: false` 처리)
4. 이미지는 `https://placehold.co` 형태의 플레이스홀더를 유지하되, `text` 파라미터에 해당 수목의 학명이나 영문명을 넣어주세요.
5. 내용은 한국어(Korean)로 작성해주세요.

**[예시 포맷]**

```json
[
  {
    "basicInfo": {
      "name": "수목명(국명)",
      "scientific_name": "Scientific Name",
      "description": "[구분] ...\n[성상] ...\n[수형] ...\n[동정 포인트] ...",
      "status": "published",
      "main_image_url": "..."
    },
    "sections": [
      {
        "section_type": "leaf",
        "content": "...",
        "image_url": "...",
        "is_enabled": true
      },
      ...
    ]
  }
]
```

**[생성할 수목 리스트]**
(여기에 원하는 나무 이름을 적으세요. 예: 잣나무, 전나무, 주목, 향나무, 비자나무)

---
