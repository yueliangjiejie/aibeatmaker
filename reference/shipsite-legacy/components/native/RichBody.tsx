import type { ReactNode } from "react";

/**
 * Section bodies are plain text: blank lines split paragraphs and
 * [text](url) inside a paragraph becomes a real link.
 */
export function RichBody({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <>
      {text
        .split(/\n\n+/)
        .map((p, i) => (
          <p key={i}>{renderInline(p)}</p>
        ))}
    </>
  );
}

function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let k = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <a key={`l${k++}`} href={m[2]}>
        {m[1]}
      </a>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
