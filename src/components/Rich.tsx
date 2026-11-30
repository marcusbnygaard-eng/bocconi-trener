import katex from 'katex';
import { Fragment, type ReactNode } from 'react';

const cache = new Map<string, string>();
function tex(s: string): string {
  let h = cache.get(s);
  if (!h) {
    h = katex.renderToString(s, { throwOnError: false });
    cache.set(s, h);
  }
  return h;
}

function inline(text: string): ReactNode[] {
  const parts = text.split(/(\$[^$]+\$|\*\*[^*]+\*\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith('$') && p.endsWith('$') && p.length > 1) return <span key={i} dangerouslySetInnerHTML={{ __html: tex(p.slice(1, -1)) }} />;
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{inline(p.slice(2, -2))}</strong>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

/** Text with $math$, **bold** and blank-line paragraphs. */
export function Rich({ text, block = false }: { text: string; block?: boolean }) {
  if (!block) return <>{inline(text)}</>;
  return (
    <>
      {text.split(/\n\n/).map((p, i) => (
        <p key={i}>{inline(p)}</p>
      ))}
    </>
  );
}
