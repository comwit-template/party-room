/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "애프터세븐",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 파티룸 정보를 따른다. */
  wordmark: "After Seven",
  title: "애프터세븐 After Seven | 저녁 일곱 시, 긴 식탁이 있는 방",
  description: "긴 식탁 하나를 저녁 모임에 빌려드려요. 인원을 바꾸면 의자가 놓이고 총액과 한 사람 값이 바로 나와요.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
