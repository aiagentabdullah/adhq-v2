export interface TrendRssItem {
  title: string;
  url: string;
  snippet: string;
  published_at: string | null;
  source_name: string;
}

function decodeXml(value: string): string {
  let text = value.replace(/<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>/g, "$1");
  // Decode nested entities before stripping provider-supplied HTML markup.
  for (let pass = 0; pass < 3; pass++) {
    text = text
      .replace(/&amp;/g, "&").replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
      .replace(/&nbsp;|&#160;/g, " ")
      .replace(/&#(\\d+);/g, (_match, digits) => {
        const codePoint = Number(digits);
        return codePoint > 0 && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : " ";
      })
      .replace(/&#x([0-9a-f]+);/gi, (_match, digits) => {
        const codePoint = parseInt(digits, 16);
        return codePoint > 0 && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : " ";
      })
      .replace(/<[^>]*>/g, " ");
  }
  return text.replace(/\\s+/g, " ").trim();
}

export function parseGoogleNewsRss(xml: string, maxItems = 15): TrendRssItem[] {
  if (!xml || !Number.isInteger(maxItems) || maxItems < 1) return [];
  const items = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].slice(0, Math.min(maxItems * 3, 60));
  const results: TrendRssItem[] = [];
  const seen = new Set<string>();
  for (const match of items) {
    const block = match[1];
    const field = (tag: string) => {
      const expression = new RegExp("<" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + tag + ">", "i");
      return decodeXml((block.match(expression) || [])[1] || "");
    };
    const title = field("title").slice(0, 240);
    const rawUrl = field("link");
    let url: URL;
    try { url = new URL(rawUrl); } catch { continue; }
    if (url.protocol !== "https:" || !title || seen.has(url.href)) continue;
    seen.add(url.href);
    const dateValue = field("pubDate");
    const parsedDate = dateValue ? new Date(dateValue) : null;
    results.push({
      title,
      url: url.href.slice(0, 1200),
      snippet: field("description").slice(0, 900),
      published_at: parsedDate && Number.isFinite(parsedDate.getTime()) ? parsedDate.toISOString().slice(0, 10) : null,
      source_name: field("source").slice(0, 180) || "Google News RSS"
    });
    if (results.length >= maxItems) break;
  }
  return results;
}
