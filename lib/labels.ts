/** 노션 페이지 제목에서 화면용 짧은 제목과 구분(개념·실습·부록)을 뽑아냄 */

export function cleanTitle(t: string) {
  // "#2.PPT 템플릿 스킬 만들기 — 내 PPT 양식을 … — 스킬 실습 예시" → 앞부분만
  return t.split(" — ")[0].trim();
}

export function kindOf(t: string): { label: string; cls: string } {
  if (/무엇인가|이해|개념/.test(cleanTitle(t)) || /구조 이해/.test(t)) return { label: "개념", cls: "tag" };
  if (/^부록/.test(t.trim())) return { label: "부록", cls: "tag tag-a" };
  return { label: "실습", cls: "tag tag-p" };
}
