"use client";

import { useEffect, useId, useState } from "react";

export default function Mermaid({ chart }: { chart: string }) {
  const id = "m" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          theme: "base",
          securityLevel: "strict",
          fontFamily: "'IBM Plex Sans KR', sans-serif",
          themeVariables: {
            primaryColor: "#E6ECFB",
            primaryBorderColor: "#1D3FAF",
            primaryTextColor: "#14202B",
            lineColor: "#55606B",
            fontSize: "15px",
          },
        });
        const { svg } = await mermaid.render(id, chart);
        if (alive) setSvg(svg);
      } catch {
        if (alive) setFailed(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [chart, id]);

  if (failed) {
    return (
      <pre className="diagram-fallback">
        <code>{chart}</code>
      </pre>
    );
  }
  return (
    <figure className="diagram" aria-label="흐름도">
      {svg ? <div dangerouslySetInnerHTML={{ __html: svg }} /> : <div className="diagram-loading">흐름도를 불러오는 중…</div>}
    </figure>
  );
}
