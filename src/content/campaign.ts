/**
 * 연말 캠페인 "올해의 LP" 카피. 컴포넌트에 문자열을 하드코딩하지 않는다.
 * TODO: copywriter 에이전트 검수 / 기획 확정 카피로 교체
 */
export const campaignCopy = {
  meta: {
    title: "올해의 LP — 이음",
    description: "누군가의 올해의 노래를 듣고, 나의 올해의 노래를 LP로 남겨 보세요.",
  },
  home: {
    heading: "오늘의 겨울 사연",
    subheading: "누군가 노래에 남긴 이야기를 랜덤으로 들려드려요",
    noteTitle: "바늘을 LP 위에 올려보세요",
    // 시안은 "1분 동안"이지만 Apple Music 미리듣기는 30초라 재생 시간을 적지 않는다
    noteBody: "끌어서 올리면 사연 하나가 흘러나와요",
    needleLabel: "바늘을 LP에 올려 랜덤 사연 듣기",
    emptyTitle: "아직 남겨진 LP가 없어요",
    emptyBody: "첫 번째 올해의 노래를 남겨 주세요",
    errorTitle: "LP를 불러오지 못했어요",
    errorBody: "잠시 후 다시 시도해 주세요",
    from: "from.",
    // TODO: 카드에 닉네임 필드가 생기면 그 값을 쓴다
    anonymous: "익명의 누군가",
    previewLabel: "미리듣기",
    cta: "내 올해의 LP 만들기",
  },
  make: {
    heading: "올해의 노래를 골라 주세요",
    searchPlaceholder: "노래, 아티스트 검색",
    searching: "검색 중…",
    reselect: "다시 고르기",
    searchEmpty: "검색 결과가 없어요",
    searchError: "검색하지 못했어요. 잠시 후 다시 시도해 주세요.",
    messageLabel: "이 노래에 남길 한 줄",
    messagePlaceholder: "이 노래와 함께한 올해의 순간을 적어 주세요",
    submit: "LP 만들기",
    submitting: "LP 굽는 중…",
    forbidden: "한 줄에 쓸 수 없는 표현이 있어요. 다시 적어 주세요.",
    failed: "저장하지 못했어요. 잠시 후 다시 시도해 주세요.",
    back: "돌아가기",
  },
  card: {
    notFound: "LP를 찾을 수 없어요",
    shareKakao: "카카오톡",
    shareStory: "인스타 스토리",
    copyLink: "링크 복사",
    copied: "링크를 복사했어요",
    storySaved: "이미지를 저장했어요. 인스타그램 스토리에 올려 주세요.",
    makePlaylist: "내 노래로 플레이리스트 만들기",
    makePlaylistHint: "이음에서 이 노래에 음악으로 답장을 받아 보세요",
    makeMine: "나도 올해의 LP 만들기",
    kakaoButton: "LP 들어보기",
  },
} as const;
