import "server-only";

import { env } from "@/lib/env";
import type { CampaignCard, Song } from "@/lib/types";

/**
 * 이음 백엔드(EEUM-BE) 호출. 브라우저는 이 함수를 직접 쓰지 않고 /api/* Route Handler 를 거친다
 * (백엔드에 CORS 를 열지 않기 위해).
 */

type ApiResponse<T> = {
  result: "SUCCESS" | "ERROR";
  data: T | null;
  error: { code: string; message: string; data: unknown } | null;
};

export class EeumApiError extends Error {
  constructor(
    readonly status: number,
    readonly code?: unknown,
  ) {
    super(`EEUM API ${status}${code ? ` (${String(code)})` : ""}`);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  const res = await fetch(`${env.apiBaseUrl}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
    signal: AbortSignal.timeout(5000),
  });
  if (res.status === 204) return null;
  const body = (await res.json().catch(() => null)) as ApiResponse<T> | null;
  if (!res.ok || body?.result !== "SUCCESS") {
    throw new EeumApiError(res.status, body?.error?.data);
  }
  return body.data;
}

export async function searchSongs(term: string): Promise<Song[]> {
  const params = new URLSearchParams({ term, types: "songs", limit: "20" });
  return (await request<Song[]>(`/apple-music/search?${params}`)) ?? [];
}

// ── 캠페인 카드 ──────────────────────────────────────────────

// dev 에서는 Route Handler 와 페이지가 다른 모듈 인스턴스라 globalThis 에 둔다
const mockStore = globalThis as unknown as { __eeumMockCards?: Map<string, CampaignCard> };
const mockCards = (mockStore.__eeumMockCards ??= new Map<string, CampaignCard>());

/** 목 모드에서 카드가 하나도 없으면 실제 검색 결과로 예시 카드 1장을 만든다 (미리듣기 확인용, 개발 전용) */
async function seedMockCards() {
  if (mockCards.size > 0) return;
  const [song] = await searchSongs("Last Christmas Wham!").catch(() => []);
  if (!song) return;
  mockCards.set("1", {
    ...song,
    cardId: "1",
    message: "[예시] 첫눈 오던 날, 이 노래가 끝날 때까지 한 정거장 더 걸었어요.",
  });
}

export async function createCard(input: Song & { message: string }): Promise<CampaignCard> {
  if (env.campaignApiMock) {
    const card = { ...input, cardId: String(Date.now()) + String(mockCards.size) };
    mockCards.set(card.cardId, card);
    return card;
  }
  const card = await request<CampaignCard>("/campaign/cards", {
    method: "POST",
    body: JSON.stringify(input),
  });
  if (!card) throw new EeumApiError(500);
  return card;
}

export async function getCard(cardId: string): Promise<CampaignCard | null> {
  if (!/^\d{1,19}$/.test(cardId)) return null;
  if (env.campaignApiMock) return mockCards.get(cardId) ?? null;
  try {
    return await request<CampaignCard>(`/campaign/cards/${cardId}`);
  } catch (e) {
    if (e instanceof EeumApiError && e.status === 404) return null;
    throw e;
  }
}

export async function getRandomCard(exclude: string[]): Promise<CampaignCard | null> {
  if (env.campaignApiMock) {
    await seedMockCards();
    const pool = [...mockCards.values()].filter((c) => !exclude.includes(c.cardId));
    const candidates = pool.length > 0 ? pool : [...mockCards.values()];
    return candidates[Math.floor(Math.random() * candidates.length)] ?? null;
  }
  const params = new URLSearchParams();
  exclude.forEach((id) => params.append("exclude", id));
  return request<CampaignCard>(`/campaign/cards/random?${params}`, { cache: "no-store" });
}
