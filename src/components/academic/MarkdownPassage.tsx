import React, { useMemo } from 'react';
import katex from 'katex';
import { sanitizeSvg } from '../../utils/svgSanitizer';

interface Props {
  markdown: string;
  visualSvg?: string;
}

function renderLatex(tex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return tex;
  }
}

/**
 * Renders inline text safely supporting **bold**, *italic*, `code`, and $inline math$.
 * Never executes arbitrary HTML from imported packs.
 */
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Match $$...$$ (unlikely inline), $...$, **...**, *...*, `...`
  const tokenRegex = /(\$(?:\\.|[^$])+\$|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('$') && token.endsWith('$')) {
      const tex = token.slice(1, -1);
      nodes.push(
        <span
          key={`${keyPrefix}-m-${idx++}`}
          dangerouslySetInnerHTML={{ __html: renderLatex(tex, false) }}
        />
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${idx++}`} className="font-semibold text-slate-900 dark:text-slate-100">
          {renderInline(token.slice(2, -2), `${keyPrefix}-bi-${idx}`)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={`${keyPrefix}-i-${idx++}`}>
          {renderInline(token.slice(1, -1), `${keyPrefix}-ii-${idx}`)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${idx++}`}
          className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.85em] dark:bg-slate-800"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

function parseAlignments(sepLine: string): Array<'left' | 'center' | 'right'> {
  return sepLine
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((cell) => {
      const c = cell.trim();
      if (c.startsWith(':') && c.endsWith(':')) return 'center';
      if (c.endsWith(':')) return 'right';
      return 'left';
    });
}

function splitRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim());
}

export function MarkdownPassage({ markdown, visualSvg }: Props) {
  const safeSvg = useMemo(() => (visualSvg ? sanitizeSvg(visualSvg) : ''), [visualSvg]);

  const blocks = useMemo(() => {
    const lines = markdown.replace(/\r\n/g, '\n').split('\n');
    const result: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i].trim();
      if (!line) {
        i++;
        continue;
      }

      // Display math block: $$ ... $$ (single or multi-line)
      if (line.startsWith('$$')) {
        let texLines: string[] = [];
        if (line.endsWith('$$') && line.length > 4) {
          texLines = [line.slice(2, -2).trim()];
          i++;
        } else {
          texLines.push(line.slice(2));
          i++;
          while (i < lines.length && !lines[i].trim().endsWith('$$')) {
            texLines.push(lines[i]);
            i++;
          }
          if (i < lines.length) {
            texLines.push(lines[i].trim().replace(/\$\$$/, ''));
            i++;
          }
        }
        result.push(
          <div
            key={`dm-${i}`}
            className="my-3 overflow-x-auto rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/50"
            dangerouslySetInnerHTML={{ __html: renderLatex(texLines.join('\n'), true) }}
          />
        );
        continue;
      }

      // Headings
      if (line.startsWith('### ')) {
        result.push(
          <h3 key={`h3-${i}`} className="mt-5 mb-2 text-base font-bold text-slate-900 dark:text-slate-100">
            {renderInline(line.slice(4), `h3-${i}`)}
          </h3>
        );
        i++;
        continue;
      }
      if (line.startsWith('## ')) {
        result.push(
          <h2 key={`h2-${i}`} className="mt-5 mb-2 text-lg font-bold text-slate-900 dark:text-slate-100">
            {renderInline(line.slice(3), `h2-${i}`)}
          </h2>
        );
        i++;
        continue;
      }

      // GFM Table
      if (
        line.includes('|') &&
        i + 1 < lines.length &&
        /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(lines[i + 1].trim())
      ) {
        const headers = splitRow(line);
        const aligns = parseAlignments(lines[i + 1]);
        i += 2;
        const rows: string[][] = [];
        while (i < lines.length && lines[i].trim().includes('|')) {
          rows.push(splitRow(lines[i]));
          i++;
        }
        result.push(
          <div key={`tbl-${i}`} className="my-4 overflow-x-auto">
            <table>
              <thead>
                <tr>
                  {headers.map((h, ci) => (
                    <th key={ci} style={{ textAlign: aligns[ci] ?? 'left' }}>
                      {renderInline(h, `th-${i}-${ci}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci} style={{ textAlign: aligns[ci] ?? 'left' }}>
                        {renderInline(cell, `td-${i}-${ri}-${ci}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }

      // Unordered list
      if (line.startsWith('- ') || line.startsWith('* ')) {
        const items: string[] = [];
        while (i < lines.length && (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))) {
          items.push(lines[i].trim().slice(2));
          i++;
        }
        result.push(
          <ul key={`ul-${i}`} className="my-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {items.map((item, li) => (
              <li key={li}>{renderInline(item, `li-${i}-${li}`)}</li>
            ))}
          </ul>
        );
        continue;
      }

      // Paragraph
      const pLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim() !== '' &&
        !lines[i].trim().startsWith('#') &&
        !lines[i].trim().startsWith('$$') &&
        !lines[i].trim().startsWith('- ') &&
        !lines[i].trim().startsWith('* ') &&
        !(lines[i].includes('|') && i + 1 < lines.length && lines[i + 1].includes('---'))
      ) {
        pLines.push(lines[i].trim());
        i++;
      }
      result.push(
        <p key={`p-${i}`} className="my-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {renderInline(pLines.join(' '), `p-${i}`)}
        </p>
      );
    }

    return result;
  }, [markdown]);

  return (
    <div className="passage-prose">
      {blocks}
      {safeSvg && (
        <figure className="my-5 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/40">
          <div
            className="flex justify-center overflow-x-auto [&_svg]:max-w-full [&_svg]:h-auto"
            dangerouslySetInnerHTML={{ __html: safeSvg }}
          />
        </figure>
      )}
    </div>
  );
}
