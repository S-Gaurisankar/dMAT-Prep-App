/**
 * Strict inline SVG sanitizer for custom JSON pack imports.
 * Strips scripts, event handlers, foreignObject, unsafe URIs, and disallowed elements.
 * Works safely in both browser (DOMParser) and Node/Vitest (regex fallback).
 */

const BLOCKED_TAGS = new Set([
  'script',
  'foreignobject',
  'iframe',
  'object',
  'embed',
  'audio',
  'video',
  'link',
  'meta',
  'style',
]);

export function sanitizeSvg(svg: string | undefined): string {
  if (!svg || typeof svg !== 'string') return '';
  const trimmed = svg.trim();
  if (!trimmed.toLowerCase().includes('<svg')) return '';

  // Remove HTML comments
  let cleaned = trimmed.replace(/<!--[\s\S]*?-->/g, '');

  // Strip blocked elements and their contents
  for (const tag of BLOCKED_TAGS) {
    const paired = new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'gi');
    const selfClosing = new RegExp(`<${tag}\\b[^>]*\\/?>`, 'gi');
    cleaned = cleaned.replace(paired, '').replace(selfClosing, '');
  }

  // Strip inline event handlers (onClick, onload, onerror, etc.)
  cleaned = cleaned.replace(/\s+on[a-z0-9_-]*\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Neutralize javascript:/data:/http(s) external href/xlink:href inside SVGs
  cleaned = cleaned.replace(
    /\s+(?:xlink:)?href\s*=\s*(?:"\s*(?:javascript:|data:|https?:)[^"]*"|'\s*(?:javascript:|data:|https?:)[^']*')/gi,
    ''
  );

  // Strip javascript: or external url(...) inside style attributes
  cleaned = cleaned.replace(/url\s*\(\s*['"]?\s*(?:https?:|javascript:|data:)[^)]*\)/gi, 'none');

  // If running in browser, double-verify root element is <svg>
  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(cleaned, 'image/svg+xml');
    if (doc.querySelector('parsererror')) return '';
    const root = doc.documentElement;
    if (!root || root.tagName.toLowerCase() !== 'svg') return '';

    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    const toRemove: Element[] = [];
    let current: Node | null = walker.currentNode;
    while (current) {
      if (current.nodeType === Node.ELEMENT_NODE) {
        const el = current as Element;
        const name = el.tagName.toLowerCase();
        if (BLOCKED_TAGS.has(name)) {
          toRemove.push(el);
        } else {
          for (const attr of Array.from(el.attributes)) {
            const an = attr.name.toLowerCase();
            if (an.startsWith('on')) {
              el.removeAttribute(attr.name);
            } else if ((an === 'href' || an === 'xlink:href') && !attr.value.trim().startsWith('#')) {
              el.removeAttribute(attr.name);
            }
          }
        }
      }
      current = walker.nextNode();
    }
    toRemove.forEach((el) => el.remove());
    return new XMLSerializer().serializeToString(root);
  }

  // Node fallback sanity check
  if (!/^<svg\b/i.test(cleaned)) return '';
  return cleaned;
}
