import { NextResponse } from "next/server";
import { Client } from "@notionhq/client";

export const dynamic = "force-dynamic";

// 임시 진단용: 페이지 부모 경로를 따라가며 어디서 막히는지 확인
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") || "";
  const notion = new Client({ auth: process.env.NOTION_TOKEN });
  const steps: unknown[] = [];
  let cur = id;
  for (let i = 0; i < 6 && cur; i++) {
    try {
      const p: any = await notion.pages.retrieve({ page_id: cur });
      steps.push({ id: p.id, parent: p.parent, object: p.object });
      cur = p.parent?.page_id || p.parent?.block_id || "";
      if (p.parent?.block_id) {
        const b: any = await notion.blocks.retrieve({ block_id: p.parent.block_id });
        steps.push({ block: b.id, parent: b.parent, type: b.type });
        cur = b.parent?.page_id || "";
      }
    } catch (e: any) {
      steps.push({ error: e?.code || "unknown", message: e?.message, status: e?.status });
      break;
    }
  }
  return NextResponse.json({ root: process.env.NOTION_ROOT_PAGE_ID || "default", steps });
}
