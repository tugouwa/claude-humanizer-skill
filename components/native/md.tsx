// Tiny inline-markdown renderer for approved copy: paragraphs on blank lines,
// [text](href) links inline. Copy stays verbatim; only links become anchors.
import type { ReactNode } from "react";

const LINK_RE = /\[([^\]]+)\]\(([^)\s]+)\)/g;

function renderInline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  LINK_RE.lastIndex = 0;
  while ((m = LINK_RE.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <a key={`${keyBase}-${m.index}`} href={m[2]}>
        {m[1]}
      </a>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Md({ text, className }: { text?: string; className?: string }) {
  if (!text) return null;
  const paras = text.split(/\n{2,}/).filter((p) => p.trim().length > 0);
  return (
    <>
      {paras.map((para, pi) => (
        <p key={pi} className={className}>
          {renderInline(para, String(pi))}
        </p>
      ))}
    </>
  );
}

// Inline form for use inside another element (a <p>, a table cell).
export function MdInline({ text }: { text?: string }) {
  if (!text) return null;
  return <>{renderInline(text, "i")}</>;
}
