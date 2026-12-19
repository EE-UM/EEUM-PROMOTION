/** EEUM-BE GET /apple-music/search 응답 항목 */
export type Song = {
  songName: string;
  artistName: string;
  albumName: string;
  artworkUrl: string;
  previewMusicUrl: string;
};

/** EEUM-BE /campaign/cards 응답. cardId 는 TSID 문자열 (JS Number 정밀도 초과) */
export type CampaignCard = Song & {
  cardId: string;
  message: string;
  /** 시안의 "from. 닉네임". 백엔드에 아직 없어 선택 값 */
  nickname?: string;
};

export const MESSAGE_MAX_LENGTH = 50;
