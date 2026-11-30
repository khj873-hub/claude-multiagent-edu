import Link from "next/link";
import BannerCarousel from "@/components/BannerCarousel";
import { banners, sessions, ROOT_PAGE_ID } from "@/lib/course";
import { getSessionPages, notionReady } from "@/lib/notion";

export const revalidate = 300; // 5분마다 노션 변경 반영

function kindOf(t: string): { label: string; cls: string } {
  if (/무엇인가|이해|개념/.test(t.split(" — ")[0]) || /구조 이해/.test(t)) return { label: "개념", cls: "tag" };
  if (/^부록/.test(t.trim())) return { label: "부록", cls: "tag tag-a" };
  return { label: "실습", cls: "tag tag-p" };
}

function cleanTitle(t: string) {
  // "#2.PPT 템플릿 스킬 만들기 — 내 PPT 양식을 … — 스킬 실습 예시" → 앞부분만
  return t.split(" — ")[0].trim();
}

export default async function Home() {
  const found = await getSessionPages(ROOT_PAGE_ID);

  return (
    <>
      <section className="hero">
        <div className="wrap-wide">
          <h1 className="sr">클로드로 멀티에이전트 만들기 — 2026년 12월 교육 커리큘럼</h1>
          <BannerCarousel slides={banners} />
        </div>
      </section>

      <section className="wrap intro">
        <div className="card">
          <h2 className="card-h"><IconTarget />과정 소개</h2>
          <p>
            Claude를 활용해 오케스트레이터(팀장)와 서브 에이전트가 역할을 나눠 일하는 <b>멀티에이전트 팀</b>을 직접
            만들어 보는 5회차 실습 과정입니다. 웹 서비스 제작에서 백엔드 연동, 블로그 자동 발행, 전자책 제작까지 실제
            결과물을 만들며 AI 팀을 업무에 적용하는 방법을 익힙니다.
          </p>
        </div>
        <div className="card">
          <h2 className="card-h"><IconCal />과정 한눈에 보기</h2>
          <dl className="facts">
            <div><dt>일정</dt><dd>총 5회차, 회차당 3시간 (12/02 ~ 12/10)</dd></div>
            <div><dt>핵심 도구</dt><dd>Claude 플러그인 · 스킬, MCP(GitHub, Vercel, Supabase), Claude in Chrome</dd></div>
            <div><dt>학습 흐름</dt><dd>멀티에이전트 구조 이해 → 웹 서비스 구현 · 배포 → 백엔드 연결 → 블로그 자동화 → 전자책 제작</dd></div>
          </dl>
        </div>
        <div className="card">
          <h2 className="card-h"><IconTrophy />과정을 마치면</h2>
          <ul className="checks">
            <li>역할별 에이전트로 이루어진 <b>나만의 멀티에이전트 팀</b>을 설계하고 Claude 플러그인으로 만들 수 있습니다.</li>
            <li>GitHub · Vercel · Supabase MCP를 연동해 웹 서비스를 기획부터 배포까지 진행할 수 있습니다.</li>
            <li>블로그와 전자책 같은 콘텐츠 제작 파이프라인을 자동화할 수 있습니다.</li>
          </ul>
        </div>
      </section>

      <section className="wrap sessions" aria-labelledby="sessions-h">
        <h2 id="sessions-h" className="section-h">회차별 자료</h2>
        {!notionReady ? (
          <p className="notice">노션 연결 전입니다. 연결되면 회차별 자료가 여기에 자동으로 표시됩니다.</p>
        ) : null}
        {sessions.map((s) => {
          const page = found.get(s.num);
          return (
            <article key={s.num} className="session">
              <header className="session-head">
                <div className="session-title">
                  <span className="num">{String(s.num).padStart(2, "0")}</span>
                  <h3>{s.title}</h3>
                </div>
                <span className="date">{s.date}</span>
              </header>
              <p className="desc">{s.desc}</p>
              {page ? (
                <div className="rows">
                  <Link href={`/p/${page.id}`} className="row">
                    <span className="tag tag-a">안내</span>
                    <span className="row-t">회차 안내 · 준비물</span>
                    <Chevron />
                  </Link>
                  {page.children.map((c) => {
                    const k = kindOf(c.title);
                    return (
                      <Link key={c.id} href={`/p/${c.id}`} className="row">
                        <span className={k.cls}>{k.label}</span>
                        <span className="row-t">{cleanTitle(c.title)}</span>
                        <Chevron />
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <span className="pending">자료 준비 중</span>
              )}
            </article>
          );
        })}
      </section>
    </>
  );
}

function Chevron() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}
function IconTarget() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></svg>
  );
}
function IconCal() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
  );
}
function IconTrophy() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 6h3v2a3 3 0 0 1-3 3M7 6H4v2a3 3 0 0 0 3 3" /></svg>
  );
}
