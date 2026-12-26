/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "애프터세븐",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 파티룸 정보를 따른다. */
  wordmark: "After Seven",
  title: "애프터세븐 After Seven | 저녁 일곱 시, 긴 식탁이 있는 방",
  description: "한 팀만 이용하는 파티룸입니다. 기본 식기를 제공하며 음식 반입과 배달이 가능합니다. 인원에 맞는 좌석 배치와 대관료를 확인하세요.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
