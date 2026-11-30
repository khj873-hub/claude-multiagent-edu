import Link from "next/link";
import type { Block } from "@/lib/notion";
import { normalizeId } from "@/lib/notion";
import { RichText, plain, mapHref } from "./RichText";
import CodeBlock from "./CodeBlock";
import Mermaid from "./Mermaid";

const BG: Record<string, string> = {
  gray_background: "var(--nb-gray)", brown_background: "var(--nb-brown)",
  orange_background: "var(--nb-orange)", yellow_background: "var(--nb-yellow)",
  green_background: "var(--nb-green)", blue_background: "var(--nb-blue)",
  purple_background: "var(--nb-purple)", pink_background: "var(--nb-pink)",
  red_background: "var(--nb-red)",
};

function slug(text: string) {
  return "h-" + text.trim().replace(/\s+/g, "-").replace(/[^\p{L}\p{N}-]/gu, "").slice(0, 60);
}

/** 연속된 목록 항목을 하나의 ul/ol로 묶어서 그림 */
export function NotionBlocks({ blocks }: { blocks: Block[] }) {
  const out: React.ReactNode[] = [];
  let i = 0;
  while (i < blocks.length) {
    const b = blocks[i];
    if (b.type === "bulleted_list_item" || b.type === "numbered_list_item") {
      const type = b.type;
      const group: Block[] = [];
      while (i < blocks.length && blocks[i].type === type) group.push(blocks[i++]);
      const items = group.map((g) => <BlockView key={g.id} block={g} />);
      out.push(type === "bulleted_list_item" ? <ul key={b.id}>{items}</ul> : <ol key={b.id}>{items}</ol>);
      continue;
    }
    out.push(<BlockView key={b.id} block={b} all={blocks} />);
    i++;
  }
  return <>{out}</>;
}

function Children({ block }: { block: Block }) {
  return block.children?.length ? <NotionBlocks blocks={block.children} /> : null;
}

function BlockView({ block: b, all }: { block: Block; all?: Block[] }) {
  switch (b.type) {
    case "paragraph": {
      if (!b.paragraph.rich_text.length) return <div className="spacer" />;
      return (
        <>
          <p><RichText items={b.paragraph.rich_text} /></p>
          {b.children?.length ? <div className="indent"><Children block={b} /></div> : null}
        </>
      );
    }
    case "heading_1":
    case "heading_2":
    case "heading_3": {
      const h = (b as any)[b.type];
      const Tag = b.type === "heading_1" ? "h2" : b.type === "heading_2" ? "h3" : "h4";
      const text = plain(h.rich_text);
      if (h.is_toggleable) {
        return (
          <details className="toggle">
            <summary><Tag id={slug(text)} className="inline-h"><RichText items={h.rich_text} /></Tag></summary>
            <div className="toggle-body"><Children block={b} /></div>
          </details>
        );
      }
      return <Tag id={slug(text)}><RichText items={h.rich_text} /></Tag>;
    }
    case "bulleted_list_item":
      return <li><RichText items={b.bulleted_list_item.rich_text} /><Children block={b} /></li>;
    case "numbered_list_item":
      return <li><RichText items={b.numbered_list_item.rich_text} /><Children block={b} /></li>;
    case "to_do":
      return (
        <label className="todo">
          <input type="checkbox" defaultChecked={b.to_do.checked} />
          <span><RichText items={b.to_do.rich_text} /></span>
        </label>
      );
    case "toggle":
      return (
        <details className="toggle">
          <summary><RichText items={b.toggle.rich_text} /></summary>
          <div className="toggle-body"><Children block={b} /></div>
        </details>
      );
    case "quote":
      return <blockquote><RichText items={b.quote.rich_text} /><Children block={b} /></blockquote>;
    case "callout": {
      const icon = b.callout.icon?.type === "emoji" ? b.callout.icon.emoji : null;
      const bg = BG[b.callout.color] ?? "var(--nb-gray)";
      return (
        <div className="callout" style={{ background: bg }}>
          {icon ? <span className="callout-icon" aria-hidden="true">{icon}</span> : null}
          <div className="callout-body">
            {b.callout.rich_text.length ? <p><RichText items={b.callout.rich_text} /></p> : null}
            <Children block={b} />
          </div>
        </div>
      );
    }
    case "code": {
      const code = plain(b.code.rich_text);
      if (b.code.language === "mermaid") return <Mermaid chart={code} />;
      return <CodeBlock code={code} language={b.code.language} />;
    }
    case "divider":
      return <hr />;
    case "image": {
      const src = b.image.type === "external" ? b.image.external.url : b.image.file.url;
      const cap = plain(b.image.caption);
      return (
        <figure className="img">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={cap || ""} loading="lazy" />
          {cap ? <figcaption>{cap}</figcaption> : null}
        </figure>
      );
    }
    case "table": {
      const rows = (b.children ?? []).filter((r) => r.type === "table_row") as any[];
      const head = b.table.has_column_header ? rows[0] : null;
      const body = head ? rows.slice(1) : rows;
      return (
        <div className="table-wrap">
          <table>
            {head ? (
              <thead>
                <tr>{head.table_row.cells.map((c: any, j: number) => <th key={j}><RichText items={c} /></th>)}</tr>
              </thead>
            ) : null}
            <tbody>
              {body.map((r) => (
                <tr key={r.id}>
                  {r.table_row.cells.map((c: any, j: number) =>
                    j === 0 && b.table.has_row_header ? (
                      <th key={j} scope="row"><RichText items={c} /></th>
                    ) : (
                      <td key={j}><RichText items={c} /></td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "column_list":
      return <div className="columns">{(b.children ?? []).map((c) => <div key={c.id} className="column"><Children block={c} /></div>)}</div>;
    case "child_page":
      return (
        <Link href={`/p/${normalizeId(b.id)}`} className="page-card">
          <span>{b.child_page.title}</span>
          <Arrow />
        </Link>
      );
    case "link_to_page": {
      const id = b.link_to_page.type === "page_id" ? b.link_to_page.page_id : null;
      return id ? (
        <Link href={`/p/${normalizeId(id)}`} className="page-card"><span>연결된 페이지 보기</span><Arrow /></Link>
      ) : null;
    }
    case "bookmark":
    case "embed":
    case "link_preview": {
      const url = (b as any)[b.type].url as string;
      const { href, internal } = mapHref(url);
      return internal ? (
        <Link href={href} className="page-card"><span>{url}</span><Arrow /></Link>
      ) : (
        <a href={href} target="_blank" rel="noopener noreferrer" className="page-card"><span>{url}</span><Arrow /></a>
      );
    }
    case "video":
    case "file":
    case "pdf": {
      const f = (b as any)[b.type];
      const url = f.type === "external" ? f.external.url : f.file.url;
      return <a href={url} target="_blank" rel="noopener noreferrer" className="page-card"><span>{f.name || "첨부 파일 열기"}</span><Arrow /></a>;
    }
    case "equation":
      return <p className="equation">{b.equation.expression}</p>;
    case "table_of_contents": {
      const heads = (all ?? []).filter((x) => x.type === "heading_2" || x.type === "heading_1");
      if (!heads.length) return null;
      return (
        <nav className="toc" aria-label="목차">
          <strong>목차</strong>
          <ul>
            {heads.map((h) => {
              const text = plain((h as any)[h.type].rich_text);
              return <li key={h.id}><a href={`#${slug(text)}`}>{text}</a></li>;
            })}
          </ul>
        </nav>
      );
    }
    case "synced_block":
      return <Children block={b} />;
    default:
      return null;
  }
}

function Arrow() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}
