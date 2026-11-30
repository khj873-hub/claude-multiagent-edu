import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ROOT_PAGE_ID } from "@/lib/course";
import { getBlocks, getTrail, getSessionPages, normalizeId, notionReady } from "@/lib/notion";
import { CourseNav, PrevNext, flatten } from "@/components/CourseNav";
import { NotionBlocks } from "@/components/NotionBlocks";

export const revalidate = 300;
export const dynamicParams = true;

// 처음 열릴 때 만들어 두고 5분마다 노션 내용으로 새로 고침
export function generateStaticParams() {
  return [];
}

type Props = { params: { id: string } };

function validId(id: string) {
  return /^[0-9a-f]{32}$/.test(normalizeId(id));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  if (!notionReady || !validId(params.id)) return {};
  const { trail } = await getTrail(normalizeId(params.id), ROOT_PAGE_ID);
  const cur = trail[trail.length - 1];
  return cur ? { title: cur.title.split(" — ")[0] } : {};
}

export default async function NotionPage({ params }: Props) {
  if (!notionReady || !validId(params.id)) notFound();
  const id = normalizeId(params.id);
  const { inside, trail } = await getTrail(id, ROOT_PAGE_ID);
  // 과정 상위 페이지 바깥의 페이지는 보여주지 않음
  if (!inside || id === normalizeId(ROOT_PAGE_ID)) notFound();

  const page = trail[trail.length - 1];
  const crumbs = trail.slice(1, -1); // 상위(과정) 페이지 제외, 현재 페이지 제외
  const [blocks, found] = await Promise.all([getBlocks(id), getSessionPages(ROOT_PAGE_ID)]);
  const [mainTitle, ...rest] = page.title.split(" — ");
  const sessionPageId = trail[1]?.id;
  let currentSession: number | null = null;
  found.forEach((v, k) => {
    if (v.id === sessionPageId) currentSession = k;
  });
  // 공개 전 회차(또는 회차 밖)의 페이지는 열지 않음
  if (currentSession === null) notFound();
  const items = flatten(found);

  return (
    <div className="doc-layout">
    <CourseNav found={found} current={id} currentSession={currentSession} />
    <article className="doc">
      <nav aria-label="현재 위치" className="crumbs">
        <Link href="/">처음으로</Link>
        {crumbs.map((c) => (
          <span key={c.id}>
            <span aria-hidden="true"> › </span>
            <Link href={`/p/${c.id}`}>{c.title.split(" — ")[0]}</Link>
          </span>
        ))}
      </nav>
      <header className="doc-head">
        {page.icon ? <span className="doc-icon" aria-hidden="true">{page.icon}</span> : null}
        <h1>{mainTitle}</h1>
        {rest.length ? <p className="doc-sub">{rest.join(" — ")}</p> : null}
      </header>
      <div className="doc-body">
        <NotionBlocks blocks={blocks} />
      </div>
      <footer className="doc-foot">
        최종 수정 {new Date(page.lastEdited).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" })}
      </footer>
      <PrevNext items={items} current={id} />
    </article>
    </div>
  );
}
