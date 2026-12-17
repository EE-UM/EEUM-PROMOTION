# CLAUDE.md

이 파일은 이 저장소에서 작업하는 Claude Code에게 안내를 제공합니다.

## 프로젝트 개요

**이음(EEUM) 프로모션 웹** — 이음 앱을 소개하고 다운로드/웹 체험으로 유도하는 랜딩 사이트입니다.

### 이음은 어떤 서비스인가

> 음악으로 이야기를 잇다 — 누군가의 사연에 음악으로 답하고, 함께 하나의 플레이리스트를 완성하는 소셜 앱.

핵심 경험 (프로모션 카피의 근거, 기능을 지어내지 말 것):

| 기능 | 설명 |
| --- | --- |
| 사연 + 음악 | 사용자가 Apple Music 곡과 함께 사연(게시물)을 올린다 |
| 음악 댓글 | 다른 사용자는 **반드시 곡을 첨부한** 댓글로 답한다 → 댓글이 모여 플레이리스트가 된다 |
| 완성 | 댓글 수가 목표에 도달하면(또는 작성자가 직접) 사연이 "완료"되고 플레이리스트가 완성된다 |
| 흔들기(Shake) | 기기를 흔들면 무작위 사연을 받는다 — "우연한 연결" |
| 진행 중 / 완료 피드 | `Ing` / `Done` 사연 피드 |
| 알림 | 첫 댓글, 절반 도달, 목표 달성 시 푸시 알림 |
| 기타 | 좋아요, Inbox(내 사연·좋아요·댓글 단 사연), 미리듣기, Apple·카카오 로그인, 신고·차단 |

- 플랫폼: iOS 앱(React Native/Expo), 공개 웹 `eeum.site` (`/p/{postId}` 사연 공유 페이지, `/w/**` 웹에서 쓰기)
- 원천 정보: [EE-UM/EEUM-BE](https://github.com/EE-UM/EEUM-BE) (`CLAUDE.md`), [EE-UM/EEUM-RN](https://github.com/EE-UM/EEUM-RN) (`README.md`)
- 기능 설명이 애매하면 위 레포를 `gh api`로 확인하고, 그래도 모르면 추측하지 말고 사용자에게 묻는다.

### TODO (사용자 확인 필요)

- [ ] App Store / Google Play 링크
- [ ] 프로모션 목적 (출시 홍보 / 이벤트 / 상시 랜딩) 및 기간
- [ ] 도메인·배포 위치 (예: `eeum.site` 하위 경로 vs 별도 도메인)
- [ ] 분석 도구 (GA4, Amplitude 등)

## 기술 스택

- **Next.js (App Router) + TypeScript (`strict`)** — 가능한 한 Server Component, 정적 생성(SSG)
- **Tailwind CSS** — 디자인 토큰은 아래 "브랜드" 값을 테마 변수로 등록해 사용
- 패키지 매니저: **npm** (pnpm/bun 미설치)
- 배포: Vercel 가정 (확정 시 갱신)

## 명령어

```bash
npm run dev        # 개발 서버 (http://localhost:3000)
npm run build      # 프로덕션 빌드 — 작업 완료 전 반드시 통과 확인
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit (package.json에 스크립트로 추가할 것)
```

> 아직 스캐폴딩 전입니다. 처음 세팅할 때: `npx create-next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm`
> 그 후 Prettier(+ `prettier-plugin-tailwindcss`) 추가, `typecheck` 스크립트 추가.

## 디렉터리 구조 (목표)

```
src/
├── app/
│   ├── layout.tsx          # 폰트(Pretendard), 전역 메타데이터, OG
│   ├── page.tsx            # 랜딩 — 섹션 컴포넌트를 순서대로 조립만 한다
│   ├── opengraph-image.tsx # OG 이미지
│   ├── sitemap.ts / robots.ts
│   └── globals.css         # Tailwind + 브랜드 토큰
├── components/
│   ├── sections/           # Hero, HowItWorks, Shake, Playlist, Download, Footer … (섹션 1개 = 파일 1개)
│   └── ui/                 # Button, StoreBadge, PhoneMockup 등 재사용 단위
├── content/                # 카피 문자열/데이터 (컴포넌트에 카피 하드코딩 금지)
└── lib/                    # 유틸, 분석 이벤트 래퍼
public/images/              # 앱 스크린샷, 로고 (next/image로 사용)
```

## 브랜드 / 디자인

iOS 앱(EEUM-RN `shared/ui/theme.ts`)과 공개 웹(`static/web/web.css`)의 토큰을 그대로 따른다.

| 토큰 | 값 | 용도 |
| --- | --- | --- |
| `main` | `#F5F4F0` | 기본 배경 (따뜻한 오프화이트) |
| `content` | `#EAE8E0` | 카드/섹션 배경 |
| `accent` | `#C33D32` | 포인트 컬러, CTA |
| `text` | `#1D1D1D` | 본문 |
| `footnote` | `#8A8A8A` | 보조 텍스트 |
| `gray` | `#8E8E93` | 비활성/구분선 |

- 폰트: **Pretendard Variable** (fallback: `-apple-system, "Apple SD Gothic Neo", sans-serif`)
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
- 이미지는 `next/image`, 폰트는 `next/font`(로컬 Pretendard) — CLS 방지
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

| 위치 | 내용 |
| --- | --- |
| `.claude/settings.json` | 권한(allow/deny), 편집 후 자동 포맷·린트 훅 |
| `.claude/hooks/` | 훅 스크립트 (node 기반, 의존성 미설치 시 조용히 통과) |
| `.claude/agents/copywriter.md` | 이음 톤의 카피 작성/검수 |
| `.claude/agents/design-reviewer.md` | 브랜드 토큰·레이아웃·반응형 리뷰 |
| `.claude/agents/web-auditor.md` | 성능·접근성·SEO 감사 |
| `.claude/skills/add-section/` | `/add-section` — 새 랜딩 섹션 추가 절차 |
| `.claude/skills/landing-qa/` | `/landing-qa` — 빌드·Lighthouse·스크린샷 QA |
