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
};

/** 한 줄 최대 글자 수. 시안은 60자지만 EEUM-BE(campaign_card.message varchar(50))가 50자라 맞춘다 */
export const MESSAGE_MAX_LENGTH = 50;
