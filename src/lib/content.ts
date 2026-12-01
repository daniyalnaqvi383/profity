import sanitizeHtml from "sanitize-html";
import { slugify, stripHtml, countWords, readingTime } from "./utils";

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

const ALLOWED_TAGS = [
  "h2", "h3", "h4", "p", "a", "ul", "ol", "li", "blockquote", "strong", "b", "em", "i", "u", "s",
  "code", "pre", "img", "figure", "figcaption", "hr", "br", "table", "thead", "tbody", "tr", "th", "td",
  "mark", "sup", "sub", "span",
];

export function sanitizeContent(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height"],
      ol: ["start"],
      "*": ["id"],
      th: ["colspan", "rowspan"],
      td: ["colspan", "rowspan"],
      code: ["class"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesAppliedToAttributes: ["href", "src"],
    allowProtocolRelative: false,
    transformTags: {
      h1: "h2", // only one H1 per page: the post title
    },
  });
}

/**
 * Prepare stored post HTML for rendering:
 * - sanitize
 * - add stable ids to H2/H3 for the table of contents and jump links
 * - mark outbound links as external (noopener) and lazy-load images
 */
export type MediaDims = Map<string, { width: number; height: number }>;

/** Filenames of locally hosted images referenced in the HTML (for looking up their dimensions). */
export function localImageFiles(html: string): string[] {
  return Array.from(html.matchAll(/<img[^>]*src="\/media\/([^"?]+)"/gi)).map((m) => m[1]);
}

const IMG_WIDTHS = [640, 828, 1200, 1920];
const optimized = (src: string, w: number) => `/_next/image?url=${encodeURIComponent(src)}&amp;w=${w}&amp;q=75`;

export function renderContent(html: string, siteUrl: string, dims?: MediaDims) {
  const clean = sanitizeContent(html);
  const toc: TocItem[] = [];
  const used = new Map<string, number>();
  let host = "";
  try {
    host = new URL(siteUrl).host;
  } catch {}

  let out = clean.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (_m, lvl: string, _attrs: string, inner: string) => {
    const text = stripHtml(inner);
    let id = slugify(text) || "section";
    const n = used.get(id) ?? 0;
    used.set(id, n + 1);
    if (n > 0) id = `${id}-${n + 1}`;
    toc.push({ id, text, level: Number(lvl) as 2 | 3 });
    return `<h${lvl} id="${id}">${inner}</h${lvl}>`;
  });

  out = out.replace(/<a ([^>]*?)href="([^"]+)"([^>]*)>/gi, (_m, pre: string, href: string, post: string) => {
    const all = pre + post;
    // Keep link-qualifying rel values chosen in the editor (nofollow / sponsored / ugc).
    const relTokens = ((all.match(/rel="([^"]*)"/i) || [])[1] || "").split(/\s+/).filter((t) => ["nofollow", "sponsored", "ugc"].includes(t));
    const attrs = all.replace(/\s*(target|rel)="[^"]*"/gi, "").trim();
    let external = false;
    if (/^https?:\/\//i.test(href)) {
      try {
        external = new URL(href).host !== host;
      } catch {
        external = true;
      }
    }
    const rel = [...relTokens, ...(external ? ["noopener", "noreferrer"] : [])].join(" ");
    const extra = (external ? ' target="_blank"' : "") + (rel ? ` rel="${rel}"` : "");
    return `<a ${attrs ? attrs + " " : ""}href="${href}"${extra}>`;
  });

  out = out.replace(/<img ([^>]*?)\/?>/gi, (_m, attrs: string) => {
    let a = attrs.trim();
    if (!/\salt=|^alt=/i.test(" " + a)) a += ' alt=""';
    // Local uploads: add intrinsic size (no layout shift) and a responsive srcset served by the image optimiser.
    const src = (a.match(/src="(\/media\/([^"?]+))"/i) || [])[1];
    const d = src ? dims?.get(src.replace("/media/", "")) : undefined;
    if (src && d && d.width > 0) {
      const widths = IMG_WIDTHS.filter((w) => w <= d.width);
      if (!widths.length || widths[widths.length - 1] < Math.min(d.width, 1920)) widths.push(IMG_WIDTHS.find((w) => w >= d.width) ?? 1920);
      a = a.replace(/\s*(width|height|srcset|sizes)="[^"]*"/gi, "").replace(/src="[^"]+"/i, `src="${optimized(src, widths[widths.length - 1])}"`);
      a += ` srcset="${widths.map((w) => `${optimized(src, w)} ${w}w`).join(", ")}" sizes="(min-width: 768px) 704px, 100vw" width="${d.width}" height="${d.height}"`;
    }
    return `<img ${a} loading="lazy" decoding="async" />`;
  });

  // Wide tables scroll inside their own box instead of breaking the mobile layout.
  out = out.replace(/<table>/gi, '<div class="table-scroll"><table>').replace(/<\/table>/gi, "</table></div>");

  const words = countWords(stripHtml(clean));
  return { html: out, toc, words, readingTime: readingTime(words) };
}

export function contentStats(html: string) {
  const words = countWords(stripHtml(html));
  return { words, readingTime: readingTime(words) };
}
