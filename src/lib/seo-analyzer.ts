// Pure SEO analysis used by the admin editor (live) and the dashboard (stored score).
// No server-only imports: runs in the browser and on the server.

import { stripHtml, countWords } from "./utils";

export interface SeoInput {
  title: string;
  metaTitle: string;
  metaDescription: string;
  slug: string;
  focusKeyword: string;
  content: string; // HTML
  excerpt: string;
  featuredImage: string;
  featuredImageAlt: string;
  siteName?: string;
  siteUrl?: string;
  otherKeywords?: string[]; // focus keywords used by other posts
  secondaryKeywords?: string[];
  faqs?: { q: string; a: string }[];
  keyTakeaways?: string;
  otherTitles?: string[]; // SEO titles of other posts
  otherDescriptions?: string[]; // meta descriptions of other posts
  featuredImageWidth?: number; // 0 / undefined when unknown
}

export type CheckStatus = "good" | "ok" | "bad";

export interface SeoCheck {
  id: string;
  group: "keyword" | "meta" | "content" | "readability";
  label: string;
  status: CheckStatus;
  weight: number;
}

export interface SeoResult {
  score: number;
  checks: SeoCheck[];
  stats: {
    words: number;
    keywordCount: number;
    density: number;
    titleLength: number;
    descriptionLength: number;
    internalLinks: number;
    externalLinks: number;
    images: number;
    imagesMissingAlt: number;
    avgSentenceLength: number;
    readingEase: number;
    headings: number;
  };
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

function countOccurrences(haystack: string, needle: string): number {
  if (!needle) return 0;
  const h = ` ${norm(haystack)} `;
  const n = ` ${norm(needle)} `;
  let count = 0;
  let idx = h.indexOf(n);
  while (idx !== -1) {
    count++;
    idx = h.indexOf(n, idx + n.length - 1);
  }
  return count;
}

const contains = (haystack: string, needle: string) => countOccurrences(haystack, needle) > 0;

function syllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const m = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "").match(/[aeiouy]{1,2}/g);
  return m ? m.length : 1;
}

/** Flesch reading ease: 60+ is plain English, under 40 is hard to read. Only meaningful for English text. */
export function fleschReadingEase(text: string): number {
  const words = text.split(/\s+/).filter(Boolean);
  const sentences = text.split(/[.!?]+(?:\s|$)/).filter((x) => x.trim().length > 0);
  if (words.length < 30 || !sentences.length) return 100;
  const syl = words.reduce((n, w) => n + syllables(w), 0);
  return Math.max(0, Math.min(100, 206.835 - 1.015 * (words.length / sentences.length) - 84.6 * (syl / words.length)));
}

const GENERIC_ANCHORS = new Set(["click here", "here", "read more", "this link", "link", "learn more", "this", "more", "this article", "this page"]);

export function effectiveTitle(input: Pick<SeoInput, "metaTitle" | "title">) {
  return (input.metaTitle || input.title || "").trim();
}

export function analyzeSeo(input: SeoInput): SeoResult {
  const kw = input.focusKeyword.trim();
  const html = input.content || "";
  const faqs = (input.faqs ?? []).filter((f) => f.q.trim() && f.a.trim());
  const bodyText = stripHtml(html);
  // FAQs and takeaways are visible on the page, so they count as content.
  const text = [bodyText, ...faqs.map((f) => `${f.q} ${stripHtml(f.a)}`), input.keyTakeaways ?? ""].join(" ").trim();
  const words = countWords(text);
  const title = effectiveTitle(input);
  const desc = (input.metaDescription || "").trim();
  const checks: SeoCheck[] = [];
  const add = (c: SeoCheck) => checks.push(c);

  // ---------- Keyword ----------
  const kwCount = kw ? countOccurrences(text, kw) : 0;
  const density = words ? (kwCount * 100) / words : 0;

  add({
    id: "kw-set",
    group: "keyword",
    label: kw ? `Focus keyword set: “${kw}”.` : "Set a focus keyword so the page can be optimised for one search query.",
    status: kw ? "good" : "bad",
    weight: 6,
  });

  if (kw) {
    const inTitle = contains(title, kw);
    const titleStart = norm(title).startsWith(norm(kw)) || norm(title).indexOf(norm(kw)) < norm(title).length / 2;
    add({
      id: "kw-title",
      group: "keyword",
      label: inTitle
        ? titleStart
          ? "Focus keyword appears near the start of the SEO title."
          : "Focus keyword is in the SEO title. Moving it closer to the start is stronger."
        : "Add the focus keyword to the SEO title.",
      status: inTitle ? (titleStart ? "good" : "ok") : "bad",
      weight: 10,
    });
    add({
      id: "kw-desc",
      group: "keyword",
      label: contains(desc, kw) ? "Focus keyword is in the meta description." : "Use the focus keyword in the meta description.",
      status: contains(desc, kw) ? "good" : "bad",
      weight: 6,
    });
    const squash = (x: string) => norm(x).replace(/[\s-]/g, "");
    const slugHas = contains(input.slug.replace(/-/g, " "), kw) || squash(input.slug).includes(squash(kw));
    add({
      id: "kw-slug",
      group: "keyword",
      label: slugHas ? "Focus keyword is in the URL." : "Include the focus keyword in the URL slug.",
      status: slugHas ? "good" : "bad",
      weight: 6,
    });
    const firstPara = stripHtml((html.match(/<p[^>]*>[\s\S]*?<\/p>/i) || [""])[0]);
    const intro = firstPara || text.split(" ").slice(0, 100).join(" ");
    add({
      id: "kw-intro",
      group: "keyword",
      label: contains(intro, kw) ? "Focus keyword appears in the first paragraph." : "Mention the focus keyword in the first paragraph.",
      status: contains(intro, kw) ? "good" : "bad",
      weight: 6,
    });
    const headings = Array.from(html.matchAll(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/gi)).map((m) => stripHtml(m[1]));
    const inHeading = headings.some((h) => contains(h, kw));
    add({
      id: "kw-heading",
      group: "keyword",
      label: inHeading ? "Focus keyword is used in a subheading." : "Use the focus keyword in at least one H2 or H3 subheading.",
      status: inHeading ? "good" : headings.length ? "bad" : "bad",
      weight: 5,
    });
    let dStatus: CheckStatus = "good";
    let dLabel = `Keyword density is ${density.toFixed(1)}% (${kwCount}×). Good balance.`;
    if (kwCount === 0) {
      dStatus = "bad";
      dLabel = "The focus keyword does not appear in the content.";
    } else if (density < 0.5) {
      dStatus = "ok";
      dLabel = `Keyword density is ${density.toFixed(1)}% (${kwCount}×). Aim for 0.5–2.5%.`;
    } else if (density > 2.5) {
      dStatus = "bad";
      dLabel = `Keyword density is ${density.toFixed(1)}% (${kwCount}×). That reads as keyword stuffing; aim for 0.5–2.5%.`;
    }
    add({ id: "kw-density", group: "keyword", label: dLabel, status: dStatus, weight: 6 });

    if (input.otherKeywords) {
      const dup = input.otherKeywords.some((k) => k && norm(k) === norm(kw));
      add({
        id: "kw-unique",
        group: "keyword",
        label: dup
          ? "Another post already targets this keyword. Pick a different one to avoid competing with yourself."
          : "No other post targets this focus keyword.",
        status: dup ? "bad" : "good",
        weight: 4,
      });
    }
    const imgAlts = Array.from(html.matchAll(/<img[^>]*alt="([^"]*)"/gi)).map((m) => m[1]);
    const altHasKw = contains(input.featuredImageAlt, kw) || imgAlts.some((a) => contains(a, kw));
    add({
      id: "kw-alt",
      group: "keyword",
      label: altHasKw ? "An image alt text includes the focus keyword." : "Describe an image using the focus keyword in its alt text.",
      status: altHasKw ? "good" : "ok",
      weight: 3,
    });
  }

  const secondary = (input.secondaryKeywords ?? []).map((k) => k.trim()).filter(Boolean);
  if (secondary.length) {
    const missing = secondary.filter((k) => !contains(text, k));
    add({
      id: "kw-secondary",
      group: "keyword",
      label: missing.length
        ? `Related keywords not used in the content yet: ${missing.map((k) => `“${k}”`).join(", ")}.`
        : `All ${secondary.length} related keyword${secondary.length > 1 ? "s" : ""} appear in the content.`,
      status: missing.length === 0 ? "good" : missing.length < secondary.length ? "ok" : "bad",
      weight: 4,
    });
  } else if (kw) {
    add({
      id: "kw-secondary",
      group: "keyword",
      label: "Add 2–4 related keywords (synonyms and sub-topics) so the article ranks for more searches.",
      status: "ok",
      weight: 2,
    });
  }

  // ---------- Meta ----------
  const tLen = title.length;
  add({
    id: "meta-title-len",
    group: "meta",
    label:
      tLen === 0
        ? "Add an SEO title."
        : tLen < 30
          ? `SEO title is ${tLen} characters. Use 30–60 so it fills the search result.`
          : tLen > 60
            ? `SEO title is ${tLen} characters. Google cuts titles after about 60.`
            : `SEO title length is ${tLen} characters. Good.`,
    status: tLen >= 30 && tLen <= 60 ? "good" : tLen === 0 ? "bad" : "ok",
    weight: 8,
  });
  const dLen = desc.length;
  add({
    id: "meta-desc-len",
    group: "meta",
    label:
      dLen === 0
        ? "Write a meta description. Without one Google picks a random sentence."
        : dLen < 120
          ? `Meta description is ${dLen} characters. Use 120–160.`
          : dLen > 160
            ? `Meta description is ${dLen} characters. It will be cut after about 160.`
            : `Meta description length is ${dLen} characters. Good.`,
    status: dLen >= 120 && dLen <= 160 ? "good" : dLen === 0 ? "bad" : "ok",
    weight: 8,
  });
  if (input.otherTitles && title) {
    const dup = input.otherTitles.some((t) => norm(t) === norm(title));
    add({
      id: "meta-title-unique",
      group: "meta",
      label: dup ? "Another post has the same SEO title. Every page needs a unique title." : "SEO title is unique.",
      status: dup ? "bad" : "good",
      weight: 4,
    });
  }
  if (input.otherDescriptions && desc) {
    const dup = input.otherDescriptions.some((t) => norm(t) === norm(desc));
    add({
      id: "meta-desc-unique",
      group: "meta",
      label: dup ? "Another post has the same meta description. Write a unique one." : "Meta description is unique.",
      status: dup ? "bad" : "good",
      weight: 3,
    });
  }
  add({
    id: "meta-slug",
    group: "meta",
    label:
      input.slug.length === 0
        ? "Set a URL slug."
        : input.slug.length > 60
          ? `URL slug is ${input.slug.length} characters. Shorter URLs (under 60) are easier to read and share.`
          : "URL slug is short and readable.",
    status: input.slug.length > 0 && input.slug.length <= 60 ? "good" : input.slug.length === 0 ? "bad" : "ok",
    weight: 3,
  });
  add({
    id: "meta-image",
    group: "meta",
    label: input.featuredImage
      ? input.featuredImageAlt.trim()
        ? "Featured image has alt text."
        : "Add alt text to the featured image."
      : "Add a featured image. It is used for social shares and Google Discover.",
    status: input.featuredImage ? (input.featuredImageAlt.trim() ? "good" : "ok") : "bad",
    weight: 5,
  });
  if (input.featuredImage && input.featuredImageWidth) {
    const wide = input.featuredImageWidth >= 1200;
    add({
      id: "meta-image-size",
      group: "meta",
      label: wide
        ? `Featured image is ${input.featuredImageWidth}px wide. Large enough for Google Discover.`
        : `Featured image is only ${input.featuredImageWidth}px wide. Google Discover needs at least 1200px.`,
      status: wide ? "good" : "ok",
      weight: 2,
    });
  }

  // ---------- Content ----------
  add({
    id: "content-length",
    group: "content",
    label:
      words >= 1000
        ? `${words} words. In-depth content tends to rank well.`
        : words >= 600
          ? `${words} words. Good; over 1,000 words usually covers a topic more fully.`
          : words >= 300
            ? `${words} words. Thin for a competitive topic; aim for 600+.`
            : `${words} words. Write at least 300 words.`,
    status: words >= 600 ? "good" : words >= 300 ? "ok" : "bad",
    weight: 12,
  });

  const links = Array.from(html.matchAll(/<a[^>]*href="([^"]+)"/gi)).map((m) => m[1]);
  let host = "";
  try {
    host = input.siteUrl ? new URL(input.siteUrl).host : "";
  } catch {}
  const isInternal = (h: string) => h.startsWith("/") || h.startsWith("#") || (host && h.includes(host));
  const internal = links.filter((h) => isInternal(h)).length;
  const external = links.length - internal;
  add({
    id: "content-internal",
    group: "content",
    label: internal > 0 ? `${internal} internal link${internal > 1 ? "s" : ""}.` : "Link to at least one other article on your site.",
    status: internal > 0 ? "good" : "bad",
    weight: 5,
  });
  add({
    id: "content-external",
    group: "content",
    label: external > 0 ? `${external} outbound link${external > 1 ? "s" : ""} to sources.` : "Link to an authoritative outside source to support your claims.",
    status: external > 0 ? "good" : "ok",
    weight: 3,
  });
  const imgs = Array.from(html.matchAll(/<img[^>]*>/gi)).map((m) => m[0]);
  const missingAlt = imgs.filter((t) => !/alt="[^"]+"/i.test(t)).length;
  add({
    id: "content-img-alt",
    group: "content",
    label:
      imgs.length === 0
        ? "No images in the article body. Images and diagrams help readers scan."
        : missingAlt > 0
          ? `${missingAlt} image${missingAlt > 1 ? "s" : ""} in the content ${missingAlt > 1 ? "have" : "has"} no alt text.`
          : "All content images have alt text.",
    status: imgs.length === 0 ? "ok" : missingAlt > 0 ? "bad" : "good",
    weight: 3,
  });
  add({
    id: "content-excerpt",
    group: "content",
    label: input.excerpt.trim() ? "Excerpt is set for listings and feeds." : "Write a short excerpt for blog listings and the RSS feed.",
    status: input.excerpt.trim() ? "good" : "ok",
    weight: 2,
  });

  const anchors = Array.from(html.matchAll(/<a[^>]*>([\s\S]*?)<\/a>/gi)).map((m) => stripHtml(m[1]).toLowerCase().trim());
  const generic = anchors.filter((a) => GENERIC_ANCHORS.has(a)).length;
  if (anchors.length) {
    add({
      id: "content-anchors",
      group: "content",
      label: generic
        ? `${generic} link${generic > 1 ? "s use" : " uses"} vague text like “click here”. Describe the destination in the link text.`
        : "Link text describes where each link goes.",
      status: generic ? "ok" : "good",
      weight: 2,
    });
  }
  const levels = Array.from(html.matchAll(/<h([2-4])[^>]*>/gi)).map((m) => Number(m[1]));
  let skipped = false;
  let prev = 1;
  for (const l of levels) {
    if (l > prev + 1) skipped = true;
    prev = l;
  }
  if (levels.length) {
    add({
      id: "content-hierarchy",
      group: "content",
      label: skipped ? "Heading levels are skipped (for example an H3 with no H2 above it). Keep H2 → H3 → H4 in order." : "Headings follow a clean H2 → H3 order.",
      status: skipped ? "ok" : "good",
      weight: 3,
    });
  }
  const hasStructure = /<(ul|ol|table)[\s>]/i.test(html);
  add({
    id: "content-snippet",
    group: "content",
    label: hasStructure
      ? "Contains a list or table, which Google can lift into a featured snippet."
      : "Add a bulleted list, numbered steps or a table. They win featured snippets.",
    status: hasStructure ? "good" : "ok",
    weight: 2,
  });
  if (input.faqs) {
    add({
      id: "content-faq",
      group: "content",
      label: faqs.length >= 2
        ? `${faqs.length} FAQs added. They target “People also ask” and get FAQ structured data.`
        : "Add 2 or more FAQs to answer the questions people ask in Google.",
      status: faqs.length >= 2 ? "good" : "ok",
      weight: 3,
    });
  }
  if (input.keyTakeaways !== undefined) {
    const n = input.keyTakeaways.split("\n").filter((l) => l.trim()).length;
    add({
      id: "content-takeaways",
      group: "content",
      label: n >= 2 ? `${n} key takeaways summarise the article for readers and AI answers.` : "Add 3–5 key takeaways. A short summary helps readers and AI overviews quote you.",
      status: n >= 2 ? "good" : "ok",
      weight: 2,
    });
  }

  // ---------- Readability ----------
  const h2Count = (html.match(/<h[23][^>]*>/gi) || []).length;
  const neededHeadings = Math.floor(words / 300);
  add({
    id: "read-headings",
    group: "readability",
    label:
      words < 300
        ? "Subheadings: add them as the article grows."
        : h2Count >= neededHeadings
          ? `${h2Count} subheadings break up the text well.`
          : `Only ${h2Count} subheading${h2Count === 1 ? "" : "s"} for ${words} words. Add one about every 300 words.`,
    status: words < 300 || h2Count >= neededHeadings ? "good" : "ok",
    weight: 4,
  });
  const paras = Array.from(html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)).map((m) => countWords(stripHtml(m[1])));
  const longParas = paras.filter((p) => p > 150).length;
  add({
    id: "read-paragraphs",
    group: "readability",
    label: longParas ? `${longParas} paragraph${longParas > 1 ? "s are" : " is"} over 150 words. Split them up.` : "Paragraphs are a comfortable length.",
    status: longParas ? "ok" : "good",
    weight: 3,
  });
  const sentences = text.split(/[.!?]+\s/).filter((s) => s.trim().length > 0);
  const avgSentence = sentences.length ? words / sentences.length : 0;
  add({
    id: "read-sentences",
    group: "readability",
    label:
      avgSentence <= 20
        ? `Sentences average ${avgSentence.toFixed(0)} words. Easy to read.`
        : `Sentences average ${avgSentence.toFixed(0)} words. Shorter sentences (under 20) read faster.`,
    status: avgSentence <= 20 ? "good" : avgSentence <= 25 ? "ok" : "bad",
    weight: 3,
  });

  const ease = fleschReadingEase(bodyText);
  if (words >= 100) {
    add({
      id: "read-ease",
      group: "readability",
      label:
        ease >= 60
          ? `Reading ease is ${ease.toFixed(0)}/100. Plain and easy to follow.`
          : ease >= 45
            ? `Reading ease is ${ease.toFixed(0)}/100. Fairly hard; use shorter words and sentences.`
            : `Reading ease is ${ease.toFixed(0)}/100. Hard to read. Simplify the wording.`,
      status: ease >= 60 ? "good" : ease >= 45 ? "ok" : "bad",
      weight: 3,
    });
  }
  const longSentences = sentences.filter((x) => countWords(x) > 25).length;
  const longPct = sentences.length ? (longSentences / sentences.length) * 100 : 0;
  if (sentences.length >= 5) {
    add({
      id: "read-long",
      group: "readability",
      label: longPct <= 25 ? "Few long sentences. Good rhythm." : `${longPct.toFixed(0)}% of sentences are longer than 25 words. Keep it under 25%.`,
      status: longPct <= 25 ? "good" : "ok",
      weight: 2,
    });
  }

  const total = checks.reduce((s, c) => s + c.weight, 0);
  const got = checks.reduce((s, c) => s + (c.status === "good" ? c.weight : c.status === "ok" ? c.weight * 0.5 : 0), 0);
  let score = total ? Math.round((got / total) * 100) : 0;
  // Thin or keyword-stuffed pages cannot score well whatever else is right.
  if (words < 150) score = Math.min(score, 40);
  else if (words < 300) score = Math.min(score, 65);
  if (kw && density > 4) score = Math.min(score, 50);

  return {
    score,
    checks,
    stats: {
      words,
      keywordCount: kwCount,
      density,
      titleLength: tLen,
      descriptionLength: dLen,
      internalLinks: internal,
      externalLinks: external,
      images: imgs.length,
      imagesMissingAlt: missingAlt,
      avgSentenceLength: avgSentence,
      readingEase: ease,
      headings: h2Count,
    },
  };
}

export function scoreTone(score: number): CheckStatus {
  return score >= 80 ? "good" : score >= 50 ? "ok" : "bad";
}
