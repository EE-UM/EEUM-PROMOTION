/**
 * 연말 캠페인 "올해의 LP" 카피. 컴포넌트에 문자열을 하드코딩하지 않는다.
 * 기준 시안: "이음 메인 재생 화면 - 19안 최종 (1).html" (19안 홈, 2-2 ~ 3-4)
 * 시안의 "1분"은 쓰지 않는다 — Apple Music 미리듣기는 30초다.
 * TODO: copywriter 에이전트 검수 / 기획 확정 카피로 교체
 */
export const campaignCopy = {
  meta: {
    title: "올해의 LP — 이음",
    description: "누군가의 올해의 노래를 듣고, 나의 올해의 노래를 LP로 남겨 보세요.",
  },
  /** 19안 홈 (랜덤 사연) */
  home: {
    heading: "2026 올해의 노래",
    // 시안: 바늘을 올리기 전엔 부제 없이 비워 둔다 (재생하면 아티스트명 자리)
    subheading: "",
    noteTitle: "바늘을 LP 위에 끌어올려서",
    noteBody: "누군가의 2026 올해의 노래를 들어보세요",
    needleLabel: "바늘을 LP에 올려 랜덤 사연 듣기",
    emptyTitle: "아직 남겨진 LP가 없어요",
    emptyBody: "첫 번째 올해의 노래를 남겨 주세요",
    errorTitle: "LP를 불러오지 못했어요",
    errorBody: "잠시 후 다시 시도해 주세요",
    noteLabel: "2026년, 이 노래는",
    previewLabel: "미리듣기",
    cta: "내 올해의 LP 만들기",
  },
  /** 3-4 친구가 링크를 열었을 때 */
  friend: {
    heading: "친구의 2026 노래가 도착했어요",
    subheading: "바늘을 올리면 친구가 고른 노래가 나와요",
    noteBody: "친구의 2026 올해의 노래를 들어보세요",
    needleLabel: "바늘을 LP에 올려 친구의 노래 듣기",
    cta: "나도 올해의 노래 남기기",
    reply: "노래로 답장하기",
    notFound: "LP를 찾을 수 없어요",
  },
  /** 2-2 노래 선택 · 2-3 한 줄 작성 */
  make: {
    title: "올해의 LP 만들기",
    back: "뒤로",
    pickHeading: "올해의 노래 한 곡",
    searchPlaceholder: "노래, 아티스트 검색",
    searching: "검색 중…",
    searchEmpty: "검색 결과가 없어요",
    searchError: "노래를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.",
    next: "다음",
    writeHeading: "이 곡에 얽힌 올해의 기억",
    change: "변경",
    messagePlaceholder: "이 노래와 함께한 올해의 순간을 적어 주세요",
    notice: "캠페인 사이트에 공개돼요 · 친구에게 공유할 수 있어요",
    submit: "LP 카드 만들기",
    submitting: "LP 굽는 중…",
    forbidden: "한 줄에 쓸 수 없는 표현이 있어요. 다시 적어 주세요.",
    failed: "저장하지 못했어요. 잠시 후 다시 시도해 주세요.",
  },
  /** 2-4 LP 완성 · 3-1 공유 시트 · 3-2 카카오톡 피드 */
  done: {
    close: "처음으로",
    saved: "2026년의 나를 담은 노래",
    heading: "올해의 LP가 완성됐어요",
    share: "친구에게 공유하기",
    // 요구사항 4: 이음 웹 작성 화면으로 (곡과 한 줄이 채워진다)
    elsewhere: "다른 곳에도 남기기",
    sheetTitle: "친구에게 내 2026 노래 보내기",
    sheetBody: "친구가 링크를 열면 내 노래를 미리듣기로 들을 수 있어요",
    sheetClose: "공유 닫기",
    shareTitle: "[이음] 올해의 노래가 도착했어요",
    shareKakao: "카카오톡",
    shareStory: "인스타 스토리",
    shareStoryHint: "앱 설치 시",
    copyLink: "링크 복사",
    copied: "링크를 복사했어요",
    storySaved: "이미지를 저장했어요. 인스타그램 스토리에 올려 주세요.",
    storyFailed: "이미지를 만들지 못했어요. 잠시 후 다시 시도해 주세요.",
    // 인스타 스토리 시트 — 웹은 스티커 공유가 안 돼서 이미지 + 링크 스티커로 안내한다
    storyTitle: "인스타 스토리로 공유",
    storyBody: "배경색을 고르고 공유하면 링크가 복사돼요. 스토리에서 링크 스티커에 붙여 넣어 주세요.",
    storyBack: "공유 방법 다시 고르기",
    storyColorLabel: "배경색",
    storyColors: { red: "레드", brown: "브라운", black: "블랙" },
    storyPreviewAlt: "인스타 스토리에 올라갈 이미지 미리보기",
    storyShare: "인스타 스토리에 공유",
    storyPreparing: "이미지 준비 중…",
    storySave: "이미지 저장",
    storyLinkCopied: "링크를 복사했어요. 스토리에서 링크 스티커에 붙여 넣어 주세요.",
    storyLongPress: "공유가 안 되면 미리보기를 길게 눌러 사진에 저장한 뒤 인스타그램에서 올려 주세요.",
    storyKakao: "카카오톡 안에서는 이미지 공유가 잘 안 돼요. Safari나 Chrome에서 열어 주세요.",
    storyOpenExternal: "Safari·Chrome에서 열기",
    kakaoPreview: "미리듣기",
    kakaoButton: "노래 듣고 답장하기",
  },
} as const;
