import type { RichTextItemResponse } from "@notionhq/client/build/src/api-endpoints";
import Link from "next/link";

const NOTION_ID = /([0-9a-f]{32})(?:[?#].*)?$/i;

/** 노션 안쪽 링크면 사이트 안 주소로 바꾸고, 바깥 링크는 그대로 둠 */
export function mapHref(href: string): { href: string; internal: boolean } {
  const clean = href.replace(/-/g, "");
  const isNotion =
    href.startsWith("/") || /notion\.(so|site|com)/.test(href);
  const m = clean.match(NOTION_ID);
  if (isNotion && m) return { href: `/p/${m[1].toLowerCase()}`, internal: true };
  return { href, internal: false };
}

const COLORS: Record<string, string> = {
  gray: "var(--n-gray)", brown: "var(--n-brown)", orange: "var(--n-orange)",
  yellow: "var(--n-yellow)", green: "var(--n-green)", blue: "var(--n-blue)",
  purple: "var(--n-purple)", pink: "var(--n-pink)", red: "var(--n-red)",
};
const BG: Record<string, string> = {
  gray_background: "var(--nb-gray)", brown_background: "var(--nb-brown)",
  orange_background: "var(--nb-orange)", yellow_background: "var(--nb-yellow)",
  green_background: "var(--nb-green)", blue_background: "var(--nb-blue)",
  purple_background: "var(--nb-purple)", pink_background: "var(--nb-pink)",
  red_background: "var(--nb-red)",
};

export function RichText({ items }: { items: RichTextItemResponse[] }) {
  return (
    <>
      {items.map((t, i) => {
        const a = t.annotations;
        let node: React.ReactNode = t.plain_text;
        if (t.type === "mention" && t.mention.type === "page") {
          return (
            <Link key={i} href={`/p/${t.mention.page.id.replace(/-/g, "")}`} className="mention">
              {t.plain_text}
            </Link>
          );
        }
        if (a.code) node = <code className="inline-code">{node}</code>;
        if (a.bold) node = <strong>{node}</strong>;
        if (a.italic) node = <em>{node}</em>;
        if (a.strikethrough) node = <s>{node}</s>;
        if (a.underline) node = <u>{node}</u>;
        const style: React.CSSProperties = {};
        if (a.color && a.color !== "default") {
          if (BG[a.color]) style.background = BG[a.color];
          else if (COLORS[a.color]) style.color = COLORS[a.color];
        }
        if (style.color || style.background) node = <span style={style}>{node}</span>;
        if (t.href) {
          const { href, internal } = mapHref(t.href);
          node = internal ? (
            <Link href={href}>{node}</Link>
          ) : (
            <a href={href} target="_blank" rel="noopener noreferrer">{node}</a>
          );
        }
        return <span key={i}>{node}</span>;
      })}
    </>
  );
}

export function plain(items: RichTextItemResponse[]) {
  return items.map((t) => t.plain_text).join("");
}
