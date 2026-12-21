/**
 * 2-2 노래 선택의 칩별 곡 목록. 서버가 Apple Music 검색으로 실제 곡(미리듣기·아트워크)을 찾아 채운다.
 * 목록이 빈 칩은 보이지 않는다.
 *
 * TODO(기획 확인): "추천"은 시안의 6곡 그대로다. "겨울"·"K-POP"은 잘 알려진 겨울 노래로 채운 초안이고,
 *   "올해 많이 들은"은 실제 차트·청취 데이터가 필요해 비워 두었다 (근거 없는 목록을 만들지 않는다).
 */
export type PickQuery = { title: string; artist: string };

export const PICK_LISTS = [
  {
    key: "recommended",
    label: "추천",
    songs: [
      { title: "Last Christmas", artist: "Wham!" },
      { title: "첫 눈", artist: "EXO" },
      { title: "Snowman", artist: "Sia" },
      { title: "Santa Tell Me", artist: "Ariana Grande" },
      { title: "Underneath the Tree", artist: "Kelly Clarkson" },
      { title: "All I Want for Christmas Is You", artist: "Mariah Carey" },
    ],
  },
  { key: "this-year", label: "올해 많이 들은", songs: [] },
  {
    key: "winter",
    label: "겨울",
    songs: [
      { title: "Let It Snow! Let It Snow! Let It Snow!", artist: "Frank Sinatra" },
      { title: "It's Beginning to Look a Lot Like Christmas", artist: "Michael Bublé" },
      { title: "Mistletoe", artist: "Justin Bieber" },
      { title: "Christmas Tree Farm", artist: "Taylor Swift" },
      { title: "눈의 꽃", artist: "박효신" },
      { title: "첫눈처럼 너에게 가겠다", artist: "에일리" },
    ],
  },
  {
    key: "kpop",
    label: "K-POP",
    songs: [
      { title: "첫 눈", artist: "EXO" },
      { title: "12월의 기적", artist: "EXO" },
      { title: "This Christmas", artist: "태연" },
      { title: "겨울잠", artist: "아이유" },
      { title: "봄날", artist: "방탄소년단" },
      { title: "Dear Santa", artist: "소녀시대" },
    ],
  },
] as const satisfies readonly { key: string; label: string; songs: readonly PickQuery[] }[];

export type PickListKey = (typeof PICK_LISTS)[number]["key"];

export const visiblePickLists = PICK_LISTS.filter((l) => l.songs.length > 0);
