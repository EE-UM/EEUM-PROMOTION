---
name: landing-qa
description: 이음 프로모션 웹의 출시 전/PR 전 품질 점검. 빌드·타입·린트, Lighthouse, 반응형 스크린샷, 메타데이터, 카피 사실성을 한 번에 확인한다. "QA 해줘", "배포 전 점검", "랜딩 확인" 요청에 사용.
---

# 랜딩 QA

CLAUDE.md "품질 기준 (완료 정의)"을 모두 확인하고 결과를 표로 보고한다. 실패 항목은 고치기 전에 먼저 보고한다.

## 1. 정적 검사

```bash
npm run typecheck && npm run lint && npm run build
```

하나라도 실패하면 출력과 함께 보고하고 여기서 멈춘다.

## 2. 서버 기동

`npm run start`를 백그라운드로 실행하고 `http://localhost:3000` 응답을 기다린다. 끝나면 직접 띄운 프로세스만 종료한다.

## 3. 반응형 스크린샷 + 인터랙션 (스크래치 디렉터리에 저장)

```bash
node scripts/qa-screens.mjs <scratch> http://localhost:3000 [cardId]
```

홈 대기 → 바늘 내리기(Enter) → 자동재생 여부(audio paused/time 로그) → 카드 → 만들기 화면을 390·360 폭으로 찍는다.
콘솔 에러가 출력되면 실패로 본다. 각 이미지를 Read로 열어 가로 스크롤, 잘림, 겹침, 톤암 위치를 시안과 비교한다.
카드 id 가 없으면 `/api/cards` 로 하나 만든 뒤 넘긴다 (목 모드).

## 4. 성능·접근성·SEO

`web-auditor` 서브에이전트를 호출해 Lighthouse 결과를 받는다. (서버가 이미 떠 있음을 알려준다)

## 5. 메타데이터 / 공유

- `curl -s http://localhost:3000 | grep -E '<title>|og:|twitter:|canonical|lang='`
- OG 이미지(`/opengraph-image`) 200 응답 및 1200×630
- `/sitemap.xml`, `/robots.txt` 응답

## 6. 카피 사실성

`src/content/`를 `copywriter`에게 검수 요청 — 없는 기능, 지어낸 수치, 남은 `TODO:` 확인.

## 보고 형식

| 항목                  | 결과  | 비고          |
| --------------------- | ----- | ------------- |
| typecheck/lint/build  | ✅/❌ |               |
| 360/390/1280 레이아웃 |       | 스크린샷 경로 |
| Lighthouse P/A/SEO    | 점수  | 목표 90/95/95 |
| 메타데이터·OG         |       |               |
| 카피                  |       | 남은 TODO 수  |
