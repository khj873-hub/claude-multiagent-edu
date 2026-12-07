import { Client, isFullBlock, isFullPage } from "@notionhq/client";
import type {
  BlockObjectResponse,
  PageObjectResponse,
} from "@notionhq/client/build/src/api-endpoints";
import { cache } from "react";
import { sessions } from "./course";

export type Block = BlockObjectResponse & { children?: Block[] };

const token = process.env.NOTION_TOKEN;
export const notionReady = Boolean(token);
const notion = token ? new Client({ auth: token }) : null;

export function normalizeId(id: string) {
  return id.replace(/-/g, "").toLowerCase();
}

/** 노션 API가 잠깐 막히면(429·5xx·네트워크) 잠시 기다렸다 다시 시도 */
async function withRetry<T>(fn: () => Promise<T>, tries = 5): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e: any) {
      last = e;
      const status = e?.status as number | undefined;
      const retryable = !status || status === 429 || status >= 500;
      if (!retryable || i === tries - 1) break;
      await new Promise((r) => setTimeout(r, 1000 * 2 ** i)); // 1·2·4·8초
    }
  }
  throw last;
}

const isBuild = process.env.NEXT_PHASE === "phase-production-build";

/** 한 블록의 바로 아래 자식들 (페이지 넘김 처리) */
async function listChildren(blockId: string): Promise<BlockObjectResponse[]> {
  if (!notion) return [];
  const out: BlockObjectResponse[] = [];
  let cursor: string | undefined;
  do {
    const res = await withRetry(() =>
      notion.blocks.children.list({
        block_id: blockId,
        start_cursor: cursor,
        page_size: 100,
      })
    );
    for (const b of res.results) if (isFullBlock(b)) out.push(b);
    cursor = res.has_more ? res.next_cursor ?? undefined : undefined;
  } while (cursor);
  return out;
}

/** 페이지 본문 블록 전체 (하위 페이지 안쪽은 읽지 않음) */
export const getBlocks = cache(async (pageId: string): Promise<Block[]> => {
  const blocks = (await listChildren(pageId)) as Block[];
  for (const b of blocks) {
    if (b.has_children && b.type !== "child_page" && b.type !== "child_database") {
      b.children = await getBlocks(b.id);
    }
  }
  return blocks;
});

export type PageInfo = {
  id: string;
  title: string;
  icon: string | null;
  parentId: string | null;
  lastEdited: string;
};

export const getPage = cache(async (pageId: string): Promise<PageInfo | null> => {
  if (!notion) return null;
  try {
    const p = await withRetry(() => notion.pages.retrieve({ page_id: pageId }));
    if (!isFullPage(p)) return null;
    return toPageInfo(p);
  } catch (e: any) {
    // 정말 없는 페이지(404)만 '없음'으로 처리. 노션이 잠깐 막힌 경우는 오류를 던져
    // "페이지를 찾을 수 없습니다"가 5분간 저장되지 않고 직전 화면을 계속 보여 주게 함
    if (e?.status === 404 || e?.code === "object_not_found") return null;
    if (isBuild) return null;
    throw e;
  }
});

function toPageInfo(p: PageObjectResponse): PageInfo {
  let title = "";
  for (const prop of Object.values(p.properties)) {
    if (prop.type === "title") title = prop.title.map((t) => t.plain_text).join("");
  }
  const icon = p.icon?.type === "emoji" ? p.icon.emoji : null;
  const parentId =
    p.parent.type === "page_id"
      ? normalizeId(p.parent.page_id)
      : p.parent.type === "block_id"
        ? "block:" + normalizeId(p.parent.block_id)
        : null;
  return { id: normalizeId(p.id), title, icon, parentId, lastEdited: p.last_edited_time };
}

/** 페이지 안에 있는 하위 페이지 목록. "#1." "#2."처럼 번호로 시작하면 번호 순, 나머지는 본문 순서대로 */
export const getChildPages = cache(
  async (pageId: string): Promise<{ id: string; title: string }[]> => {
    const blocks = await listChildren(pageId);
    const pages = blocks
      .filter((b): b is Extract<BlockObjectResponse, { type: "child_page" }> => b.type === "child_page")
      .map((b) => ({ id: normalizeId(b.id), title: b.child_page.title }));
    const num = (t: string) => {
      const m = t.trim().match(/^#\s*(\d+)\s*[.)]/);
      return m ? Number(m[1]) : Number.POSITIVE_INFINITY;
    };
    return pages
      .map((p, i) => ({ p, i, n: num(p.title) }))
      .sort((a, b) => (a.n === b.n ? a.i - b.i : a.n - b.n))
      .map((x) => x.p);
  }
);

/** 상위 페이지 아래에서 "1. …", "2. …"로 시작하는 회차 페이지 찾기 */
export const getSessionPages = cache(async (rootId: string) => {
  const map = new Map<number, { id: string; title: string; children: { id: string; title: string }[] }>();
  if (!notion) return map;
  try {
    const pages = await getChildPages(rootId);
    for (const p of pages) {
      const m = p.title.trim().match(/^(\d+)\s*[.)]/);
      if (!m) continue;
      const num = Number(m[1]);
      // 공개 전 회차는 건너뜀 (lib/course.ts 의 ready: false)
      if (sessions.find((s) => s.num === num)?.ready === false) continue;
      const children = await getChildPages(p.id);
      map.set(num, { ...p, children });
    }
  } catch (e) {
    console.error("[notion] 회차 페이지를 읽지 못했습니다", e);
    // 실행 중에는 오류를 던져, 빈 목록 대신 직전에 만들어 둔 화면을 계속 보여 주게 함
    if (!isBuild) throw e;
  }
  return map;
});

/** 페이지가 과정 상위 페이지 아래에 있는지 확인하고, 화면 위 경로(빵부스러기)를 돌려줌 */
export async function getTrail(pageId: string, rootId: string) {
  const trail: PageInfo[] = [];
  let cur = await getPage(pageId);
  let guard = 0;
  while (cur && guard++ < 8) {
    trail.unshift(cur);
    if (cur.id === normalizeId(rootId)) return { inside: true, trail };
    if (!cur.parentId) break;
    cur = await getPage(await resolvePageParent(cur.parentId));
  }
  return { inside: false, trail };
}

/** 토글·열 안에 놓인 하위 페이지는 부모가 "블록"이므로, 블록을 거슬러 올라가 페이지를 찾음 */
async function resolvePageParent(parent: string): Promise<string> {
  if (!parent.startsWith("block:") || !notion) return parent;
  let blockId = parent.slice(6);
  for (let i = 0; i < 8; i++) {
    const b = await notion.blocks.retrieve({ block_id: blockId });
    if (!isFullBlock(b)) break;
    if (b.parent.type === "page_id") return normalizeId(b.parent.page_id);
    if (b.parent.type !== "block_id") break;
    blockId = b.parent.block_id;
  }
  return "";
}
