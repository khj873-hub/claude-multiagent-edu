"use client";

import { useState } from "react";

export default function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);
  const promptLike = ["", "plain text", "javascript", "txt", "text"].includes(language);
  const label = promptLike ? "프롬프트" : language;

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="code">
      <div className="code-bar">
        <span>{label}</span>
        <button type="button" onClick={copy} className="copy-btn" aria-live="polite">
          {copied ? "복사됨" : "복사"}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}
