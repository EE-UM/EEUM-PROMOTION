---
name: add-section
description: 이음 랜딩 페이지에 새 섹션(Hero, 기능 소개, 흔들기 데모, 다운로드 CTA 등)을 추가하거나 기존 섹션을 새로 만들 때 사용. "섹션 추가", "~ 소개 영역 만들어줘" 같은 요청에 적용.
argument-hint: <섹션 이름> [설명]
---

# 랜딩 섹션 추가

인자: `$ARGUMENTS` (섹션 이름과 의도)

## 절차

1. **맥락 확인** — `CLAUDE.md`의 서비스 기능·브랜드·카피 톤, `src/app/page.tsx`의 현재 섹션 순서, `src/components/sections/` 기존 섹션의 패턴(여백, 컨테이너 폭, heading 레벨)을 읽는다.
2. **카피** — `copywriter` 서브에이전트에게 이 섹션의 헤드라인/서브카피/CTA를 요청하고, 추천안을 `src/content/<section>.ts`에 넣는다. 컴포넌트에 문자열을 하드코딩하지 않는다.
3. **구현** — `src/components/sections/<PascalName>.tsx`
   - Server Component 기본. 인터랙션이 필요하면 그 부분만 별도 `"use client"` 컴포넌트로 분리
   - `<section id="<kebab-name>" aria-labelledby="...">` + 섹션 내 첫 heading은 `h2`
   - 색은 브랜드 토큰 클래스만 (hex 직접 사용은 훅이 막는다)
   - 이미지는 `next/image`, 명시적 width/height, 의미 있는 `alt`
   - 모션은 `motion-safe:` 접두어로
4. **조립** — `src/app/page.tsx`에 import 후 적절한 위치에 배치 (Hero → 핵심 경험 → 흔들기 → 플레이리스트 완성 → 다운로드 CTA → Footer 흐름을 기본으로)
5. **검증** — `npm run typecheck && npm run lint && npm run build`
6. **리뷰** — 개발 서버에서 390px / 1280px 스크린샷을 찍어 `design-reviewer` 서브에이전트에 넘기고, 높음/중간 지적은 반영한다.
7. 결과 보고: 추가된 파일, 사용한 카피, 남은 `TODO:`.
