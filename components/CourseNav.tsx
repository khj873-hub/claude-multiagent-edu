import Link from "next/link";
import { sessions } from "@/lib/course";
import { cleanTitle, kindOf } from "@/lib/labels";

export type SessionMap = Map<number, { id: string; title: string; children: { id: string; title: string }[] }>;

export type NavItem = { id: string; title: string; session: number };

/** 이전 · 다음 페이지 계산용으로 전체 페이지를 순서대로 펼침 */
export function flatten(found: SessionMap): NavItem[] {
  const out: NavItem[] = [];
  for (const s of sessions) {
    const p = found.get(s.num);
    if (!p) continue;
    out.push({ id: p.id, title: `${s.num}회차 안내 · 준비물`, session: s.num });
    for (const c of p.children) out.push({ id: c.id, title: cleanTitle(c.title), session: s.num });
  }
  return out;
}

function NavList({ found, current, openSession }: { found: SessionMap; current: string; openSession: number | null }) {
  return (
    <ol className="cnav-list">
      {sessions.map((s) => {
        const p = found.get(s.num);
        const label = `${String(s.num).padStart(2, "0")} ${s.title}`;
        if (!p) {
          return (
            <li key={s.num} className="cnav-session muted">
              <span className="cnav-s-title">{label}</span>
              <span className="cnav-pending">준비 중</span>
            </li>
          );
        }
        return (
          <li key={s.num} className="cnav-session">
            <details open={openSession === s.num || openSession === null}>
              <summary className="cnav-s-title">{label}</summary>
              <ul>
                <li>
                  <Link href={`/p/${p.id}`} className="cnav-link" aria-current={current === p.id ? "page" : undefined}>
                    <span className="tag tag-a">안내</span>
                    <span>회차 안내 · 준비물</span>
                  </Link>
                </li>
                {p.children.map((c) => {
                  const k = kindOf(c.title);
                  return (
                    <li key={c.id}>
                      <Link href={`/p/${c.id}`} className="cnav-link" aria-current={current === c.id ? "page" : undefined}>
                        <span className={k.cls}>{k.label}</span>
                        <span>{cleanTitle(c.title)}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </details>
          </li>
        );
      })}
    </ol>
  );
}

/** 넓은 화면: 왼쪽 고정 메뉴 / 좁은 화면: 본문 위 접이식 메뉴 */
export function CourseNav({ found, current, currentSession }: { found: SessionMap; current: string; currentSession: number | null }) {
  return (
    <>
      <aside className="cnav cnav-side" aria-label="전체 교육 자료">
        <Link href="/" className="cnav-home">← 과정 처음으로</Link>
        <NavList found={found} current={current} openSession={currentSession} />
      </aside>
      <details className="cnav cnav-mobile">
        <summary>전체 교육 자료 보기</summary>
        <nav aria-label="전체 교육 자료">
          <NavList found={found} current={current} openSession={currentSession} />
        </nav>
      </details>
    </>
  );
}

export function PrevNext({ items, current }: { items: NavItem[]; current: string }) {
  const i = items.findIndex((x) => x.id === current);
  if (i < 0) return null;
  const prev = items[i - 1];
  const next = items[i + 1];
  return (
    <nav className="prevnext" aria-label="이전 · 다음 자료">
      {prev ? (
        <Link href={`/p/${prev.id}`} className="pn pn-prev">
          <span className="pn-label">이전</span>
          <span className="pn-title">{prev.title}</span>
        </Link>
      ) : <span />}
      {next ? (
        <Link href={`/p/${next.id}`} className="pn pn-next">
          <span className="pn-label">다음</span>
          <span className="pn-title">{next.title}</span>
        </Link>
      ) : <span />}
    </nav>
  );
}
