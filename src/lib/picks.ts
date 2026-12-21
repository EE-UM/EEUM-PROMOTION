import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { PICK_LISTS, type PickListKey, type PickQuery } from "@/content/picks";
import { searchSongs } from "@/lib/eeum-api";
import type { Song } from "@/lib/types";

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** 제목·아티스트로 검색해 가장 맞는 곡 1개 (미리듣기가 있는 곡만) */
async function resolve({ title, artist }: PickQuery): Promise<Song | null> {
  // 검색 실패는 던져서 캐시에 남기지 않는다 (결과 없음만 null)
  const songs = (await searchSongs(`${title} ${artist}`)).filter((s) => s.previewMusicUrl);
  const a = norm(artist);
  const t = norm(title);
  return (
    songs.find((s) => norm(s.artistName).includes(a) && norm(s.songName).includes(t)) ??
    songs.find((s) => norm(s.artistName).includes(a)) ??
    songs[0] ??
    null
  );
}

/** 칩 목록을 실제 곡으로 바꿔 캐시한다 (검색 결과는 하루 단위로만 바뀐다고 본다) */
export async function getPickList(key: PickListKey): Promise<Song[]> {
  "use cache";
  cacheLife("days");
  cacheTag(`picks:${key}`);
  const list = PICK_LISTS.find((l) => l.key === key);
  if (!list) return [];
  // 이음 백엔드(Apple Music)는 동시 요청이 몰리면 실패해서 한 곡씩 찾는다. 결과는 캐시되므로 처음 한 번만 느리다
  const songs: Song[] = [];
  for (const q of list.songs) {
    const song = await resolve(q);
    if (song) songs.push(song);
  }
  return songs;
}
