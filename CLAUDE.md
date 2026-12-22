# CLAUDE.md

이 파일은 이 저장소에서 작업하는 Claude Code에게 안내를 제공합니다.

@AGENTS.md

## 프로젝트 개요

**이음(EEUM) 프로모션 웹** — 이음 앱을 소개하고 다운로드/웹 체험으로 유도하는 랜딩 사이트입니다.

### 이음은 어떤 서비스인가

> 음악으로 이야기를 잇다 — 누군가의 사연에 음악으로 답하고, 함께 하나의 플레이리스트를 완성하는 소셜 앱.

핵심 경험 (프로모션 카피의 근거, 기능을 지어내지 말 것):

| 기능                | 설명                                                                                    |
| ------------------- | --------------------------------------------------------------------------------------- |
| 사연 + 음악         | 사용자가 Apple Music 곡과 함께 사연(게시물)을 올린다                                    |
| 음악 댓글           | 다른 사용자는 **반드시 곡을 첨부한** 댓글로 답한다 → 댓글이 모여 플레이리스트가 된다    |
| 완성                | 댓글 수가 목표에 도달하면(또는 작성자가 직접) 사연이 "완료"되고 플레이리스트가 완성된다 |
| 흔들기(Shake)       | 기기를 흔들면 무작위 사연을 받는다 — "우연한 연결"                                      |
| 진행 중 / 완료 피드 | `Ing` / `Done` 사연 피드                                                                |
| 알림                | 첫 댓글, 절반 도달, 목표 달성 시 푸시 알림                                              |
| 기타                | 좋아요, Inbox(내 사연·좋아요·댓글 단 사연), 미리듣기, Apple·카카오 로그인, 신고·차단    |

- 플랫폼: iOS 앱(React Native/Expo), 공개 웹 `eeum.site` (`/p/{postId}` 사연 공유 페이지, `/w/**` 웹에서 쓰기)
- 원천 정보: [EE-UM/EEUM-BE](https://github.com/EE-UM/EEUM-BE) (`CLAUDE.md`), [EE-UM/EEUM-RN](https://github.com/EE-UM/EEUM-RN) (`README.md`)
- 기능 설명이 애매하면 위 레포를 `gh api`로 확인하고, 그래도 모르면 추측하지 말고 사용자에게 묻는다.

## 현재 캠페인: 연말 "올해의 LP"

| #   | 요구사항                                                                              | 구현                                                                                                 |
| --- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 1   | 홈에서 바늘을 LP에 올리면 캠페인 사연(사용자가 남긴 카드) 1개 랜덤 노출               | `/` → `TurntableStage` (드래그·탭·Enter) → `/api/cards/random`                                       |
| 1-1 | 해당 곡 미리듣기 자동 재생                                                            | 바늘 내리는 제스처 안에서 `audio.play()` — **Apple 미리듣기는 30초** (1분 불가)                      |
| 2   | 노래 1곡 + 한 줄(≤70자) → 저장                                                        | `/make` (2-2 선택 → 2-3 작성) → `/api/cards` (POST) → `/c/[id]/done` (2-4 완성 + 3-1 공유 시트)      |
| 3   | 저장한 카드 링크·썸네일 카카오톡 공유                                                 | `/c/[cardId]` + `c/[id]/kakao`(800×800, 3-2) + Kakao JS SDK `Share.sendDefault`                      |
| 3-1 | 링크를 열면 같은 카드                                                                 | `/c/[cardId]` (같은 턴테이블, 바늘 올린 상태)                                                        |
| 3-2 | 인스타 스토리 공유                                                                    | 웹 → 스토리 직접 API 없음. `/c/[id]/story`(1080×1920) 이미지를 Web Share 로 넘김, 미지원 시 다운로드 |
| 4   | "내 노래로 플레이리스트 만들기" → 이음 웹 작성 화면 → Share → 카카오 가입 → 사연 발행 | `eeum.site/w/write?card={id}` (EEUM-BE 변경, 아래)                                                   |
| +   | GA                                                                                    | GA4 `NEXT_PUBLIC_GA_ID`, 이벤트는 `src/lib/analytics.ts` 에서만 정의                                 |

### 데이터 흐름

```
브라우저 ──> Next Route Handler (/api/*) ──> EEUM-BE (https://eeum.site)
                                              ├ GET  /apple-music/search        (기존)
                                              ├ POST /campaign/cards             (신규)
                                              ├ GET  /campaign/cards/{id}        (신규)
                                              └ GET  /campaign/cards/random?exclude= (신규, 없으면 204)
```

- 브라우저는 백엔드를 직접 부르지 않는다 (CORS 미개방). 사용자 단위 rate limit 은 Next 에서 (`src/lib/rate-limit.ts`)
- `cardId` 는 TSID 문자열 — Number 로 바꾸지 말 것 (2^53 초과)
- 백엔드 캠페인 API 배포 전에는 `.env.development` 의 `CAMPAIGN_API_MOCK=1` 로 메모리 목 사용 (검색은 실제 API)
- 금칙어 한 줄은 백엔드가 400 + `FORBIDDEN_WORD` 로 거절

### EEUM-BE 변경 (브랜치 `feat/year-end-campaign`, 로컬 worktree `~/IdeaProjects/EEUM-BE-campaign`)

- `domain/campaign/**` + `V16__create_campaign_card.sql` (main 기준. develop 의 옛 V16 drop_version 은 V17 로 옮겨야 함)
- `/w/write?card=` 로 폼 채우기, 비로그인·미가입 상태에서 공유 시 세션 초안 → 로그인/가입 → `/w/write/resume` 에서 자동 발행

### TODO (사용자 확인 필요)

- [ ] 배포 도메인 → `NEXT_PUBLIC_SITE_URL`, 카카오 디벨로퍼스 Web 플랫폼 도메인 등록
- [ ] `NEXT_PUBLIC_KAKAO_JS_KEY`, `NEXT_PUBLIC_GA_ID`
- [ ] 캠페인 기간, 확정 카피 (`src/content/campaign.ts` 는 초안)
- [ ] 이음 앱 UI 퀵픽스 (별도 레포 — 대상 화면 미정)

## 기술 스택

- **Next.js 16 (App Router) + TypeScript (`strict`)** — 이 버전은 학습 데이터와 다르다. API를 쓰기 전 `node_modules/next/dist/docs/` 를 확인 (`AGENTS.md`)
  - `cacheComponents: true` — 비동기 데이터는 `"use cache"`(+`cacheLife`/`cacheTag`) 하거나 `<Suspense>` 안에서 읽는다. `params` 는 `Promise`
  - `LayoutProps`/`PageProps` 등 라우트 타입은 `next typegen` 이 생성 (`npm run typecheck` 에 포함)
- **Tailwind CSS** — 디자인 토큰은 아래 "브랜드" 값을 테마 변수로 등록해 사용
- 패키지 매니저: **npm** (pnpm/bun 미설치)
- 배포: Vercel 가정 (확정 시 갱신)

## 명령어

```bash
npm run dev        # 개발 서버 (http://localhost:3000)
npm run build      # 프로덕션 빌드 — 작업 완료 전 반드시 통과 확인
npm run lint       # ESLint
npm run typecheck  # next typegen && tsc --noEmit
```

```bash
node scripts/qa-screens.mjs <outDir> [baseUrl] [cardId]  # 390/360 스크린샷 + 바늘 내리기·자동재생 확인 (시스템 Chrome)
```

환경 변수는 `src/lib/env.ts` 주석 참고. 개인 값은 `.env.local` (커밋 금지).

## 디렉터리 구조

```
src/
├── app/
│   ├── layout.tsx              # Noto Sans KR(next/font), 전역 메타데이터, GA4
│   ├── page.tsx                # 홈 — 턴테이블(랜덤 사연)
│   ├── make/page.tsx           # 올해의 노래 남기기
│   ├── c/[cardId]/             # 친구 랜딩(3-4) page, done(2-4), kakao·opengraph-image(800×800), story(1080×1920)
│   ├── api/                    # cards (POST), cards/random, music/search — 백엔드 프록시
│   ├── robots.ts / sitemap.ts / not-found.tsx
│   └── globals.css             # Tailwind + 브랜드 토큰
├── components/
│   ├── turntable/              # TurntableStage(상태·오디오), TurntableScene(LP·톤암 SVG)
│   ├── player/NowPlaying.tsx   # 제목·진행 바·컨트롤·한 줄
│   ├── make/ · share/          # MakeFlow(2-2·2-3), LpDone(2-4·3-1), FriendCtas, useShare
│   └── ui/PrimaryButton.tsx    # 시안 CTA 버튼
├── content/campaign.ts         # 카피 (컴포넌트에 문자열 하드코딩 금지)
└── lib/                        # env, eeum-api(server-only), cards(use cache), analytics, palette, og/
assets/fonts/                   # OG 이미지용 Pretendard otf
scripts/qa-screens.mjs          # 스크린샷 QA
```

## 브랜드 / 디자인

iOS 앱(EEUM-RN `shared/ui/theme.ts`)과 공개 웹(`static/web/web.css`)의 토큰을 그대로 따른다.

| 토큰       | 값        | 용도                          |
| ---------- | --------- | ----------------------------- |
| `main`     | `#F5F4F0` | 기본 배경 (따뜻한 오프화이트) |
| `content`  | `#EAE8E0` | 카드/섹션 배경                |
| `accent`   | `#C33D32` | 포인트 컬러, CTA              |
| `text`     | `#1D1D1D` | 본문                          |
| `footnote` | `#8A8A8A` | 보조 텍스트                   |
| `gray`     | `#8E8E93` | 비활성/구분선                 |

캠페인 토큰 (시안에서 추출, `globals.css` `@theme`): `campaign #651D1D`, `cream #F4EAD8`, `cream-muted #D4B8AA`, `cta #8A2D2B`, `vinyl #191919` 등.
CSS 변수를 못 쓰는 곳(메타데이터 `themeColor`, `next/og`)은 `src/lib/palette.ts` 상수를 쓰고, 값은 `globals.css` 와 같게 유지한다.

- 폰트: **Noto Sans KR** — 19안 최종 시안 기준, `next/font/google` (OG 이미지는 `assets/fonts/` 의 Pretendard otf)
- 기준 시안: "이음 메인 재생 화면 - 19안 최종 (1).html" (390×844, 0·2-2·2-3·2-4·3-1·3-2·3-4 화면). 좌표·색·동작을 그 값 그대로 쓴다
  - 시안과 다르게 둔 것: 미리듣기 30초(시안 1분), 한 줄 70자(시안 60자 — 기획 요청으로 70, BE `varchar(70)` V17), "올해 많이 들은" 목록 비움(근거 데이터 없음)
  - 2026-12 기획 요청(최종 목표 화면 기준): 배경 `campaign` 을 `#651D1D` 로(시안 `#6E2522`), 홈·친구 랜딩 CTA 를 바늘 전부터 노출, 친구 랜딩도 홈과 같은 플레이어·CTA 하나, 진행 바 아래 시간 표시 제거
- 로고·아이콘 원본: EEUM-BE `src/main/resources/static/web/img/` (logo.png, favicon.png, musicbox.png, musicnote.png)
- 무드: 따뜻하고 조용한 아날로그 감성. 네온/그라디언트 과잉, 과한 애니메이션 지양
- 임의의 hex 값 사용 금지 — 토큰에 없는 색이 필요하면 먼저 토큰을 추가하고 이유를 남긴다

## 카피 톤

- 한국어 우선, 존댓말이되 담백하게 ("~해요" 체). 과장·최상급 표현("최고의", "혁신적인") 금지
- 핵심 메시지: **"이야기에 음악으로 답하다"**, **"우연히 만나는 누군가의 사연"**, **"함께 완성하는 플레이리스트"**
- 실제로 없는 기능, 수치(사용자 수, 다운로드 수), 후기를 만들지 않는다 — 필요하면 `TODO:` 플레이스홀더
- "Apple Music"은 상표 표기 그대로, 서비스명은 "이음" (영문 표기 시 "EEUM")

## 코딩 규칙

- 섹션은 `components/sections/`에 하나씩, `page.tsx`는 조립만
- 기본은 Server Component. 인터랙션(스크롤 애니메이션, 흔들기 데모 등)이 필요한 최소 단위만 `"use client"`
- 이미지는 `next/image`, 폰트는 `next/font` — CLS 방지
- 애니메이션은 CSS/Tailwind 우선, `prefers-reduced-motion` 존중
- 모바일 퍼스트 (주 유입이 모바일 공유 링크). 360px ~ 1440px 확인
- 접근성: 의미 있는 heading 순서, 이미지 `alt`, 대비 4.5:1 이상, 키보드 포커스 표시
- 외부 링크/스토어 버튼 클릭은 `lib/analytics`의 래퍼로 이벤트 기록
- 새 의존성 추가 전 필요성을 먼저 설명할 것

## 품질 기준 (완료 정의)

1. `npm run build`, `npm run lint`, `npm run typecheck` 통과
2. Lighthouse 모바일: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95
3. 메타데이터: title, description, OG/Twitter 이미지, canonical, `lang="ko"`
4. 실제 브라우저에서 모바일·데스크톱 폭 시각 확인 (`/landing-qa` 스킬)

## 하네스 구성

| 위치                                | 내용                                                  |
| ----------------------------------- | ----------------------------------------------------- |
| `.claude/settings.json`             | 권한(allow/deny), 편집 후 자동 포맷·린트 훅           |
| `.claude/hooks/`                    | 훅 스크립트 (node 기반, 의존성 미설치 시 조용히 통과) |
| `.claude/agents/copywriter.md`      | 이음 톤의 카피 작성/검수                              |
| `.claude/agents/design-reviewer.md` | 브랜드 토큰·레이아웃·반응형 리뷰                      |
| `.claude/agents/web-auditor.md`     | 성능·접근성·SEO 감사                                  |
| `.claude/skills/add-section/`       | `/add-section` — 새 랜딩 섹션 추가 절차               |
| `.claude/skills/landing-qa/`        | `/landing-qa` — 빌드·Lighthouse·스크린샷 QA           |
