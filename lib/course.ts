// 과정 정보. 날짜·설명은 여기서 고치고, 회차별 자료는 노션에서 자동으로 읽어 옵니다.

export const ROOT_PAGE_ID =
  process.env.NOTION_ROOT_PAGE_ID || "428ea9ad18a781c59054c47486fd8e7b";

export const course = {
  title: "클로드로 멀티에이전트 만들기",
  subtitle: "2026년 12월 교육 커리큘럼 · 경기 AI캠퍼스",
  instructor: "강사 알렉스킴 · 김한중",
};

export const banners = [
  { src: "/banners/banner1.webp", alt: "1회차 · 12/02 (수) 오후. 멀티에이전트 기초 — 스킬 · MCP · 플러그인으로 나만의 AI 팀 만들기" },
  { src: "/banners/banner2.webp", alt: "2회차 · 12/08 (화) 오전. AI 팀이 만드는 웹 서비스 — 기획 → 디자인 → 구현 → 검수 → 배포" },
  { src: "/banners/banner3.webp", alt: "3회차 · 12/09 (수) 오전. 데이터가 쌓이는 웹 서비스 — 설계 · DB 에이전트로 백엔드 연결" },
  { src: "/banners/banner4.webp", alt: "4회차 · 12/09 (수) 오후. 블로그 글, AI 팀이 발행까지 — 키워드 → 작성 → SEO 검수 → 이미지 → 발행" },
  { src: "/banners/banner5.webp", alt: "5회차 · 12/10 (목) 오전. 블로그가 전자책이 되다 — 챕터 병렬 집필 · 표지 디자인 · PDF → EPUB" },
];

export type SessionMeta = {
  num: number;
  title: string;
  date: string;
  desc: string;
  /** false면 노션에 자료가 있어도 사이트에는 "자료 준비 중"으로 표시하고 페이지도 열지 않음 */
  ready?: boolean;
};

export const sessions: SessionMeta[] = [
  { num: 1, title: "멀티에이전트 기초", date: "12/02 (수) 오후", desc: "오케스트레이터 · 서브 에이전트 구조를 이해하고, 스킬과 MCP를 만든 뒤 멀티에이전트를 Claude 플러그인으로 묶습니다." },
  { num: 2, ready: false, title: "프론트엔드 웹 서비스", date: "12/08 (화) 오전", desc: "기획 → 디자인 → 화면 구현 팀으로 웹 서비스를 만들고, 검수 에이전트 점검 후 GitHub · Vercel MCP로 배포합니다." },
  { num: 3, title: "백엔드 연동", date: "12/09 (수) 오전", desc: "백엔드와 데이터베이스 개념을 익히고, 설계 · DB 담당 에이전트로 Supabase MCP를 연동해 웹 서비스에 연결한 뒤 테스트 · 검수 후 다시 배포합니다." },
  { num: 4, title: "블로그 멀티에이전트", date: "12/09 (수) 오후", desc: "키워드 발굴 → 작성 → SEO 검수 → 이미지 → 발행 풀 파이프라인을 실행하고, Claude in Chrome으로 내 블로그에 올립니다." },
  { num: 5, title: "전자책 멀티에이전트", date: "12/10 (목) 오전", desc: "전자책 멀티에이전트를 구성하고, 표지 · 내지를 HTML로 디자인해 PDF로 만든 뒤 EPUB으로 변환합니다." },
];
