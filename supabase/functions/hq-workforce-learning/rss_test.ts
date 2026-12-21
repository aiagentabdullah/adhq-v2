import { assertEquals } from "jsr:@std/assert";
import { parseGoogleNewsRss } from "./rss.ts";

Deno.test("parses a Google News RSS item and decodes XML entities", () => {
  const xml = \`<rss><channel><item>
    <title><![CDATA[New agentic AI &amp; MCP update]]></title>
    <link>https://news.google.com/rss/articles/example</link>
    <description>Tools &amp; evaluation &#8211; new release</description>
    <pubDate>Mon, 21 Dec 2026 10:00:00 GMT</pubDate>
    <source url="https://example.com">Example Research</source>
  </item></channel></rss>\`;
  assertEquals(parseGoogleNewsRss(xml), [{
    title: "New agentic AI & MCP update",
    url: "https://news.google.com/rss/articles/example",
    snippet: "Tools & evaluation – new release",
    published_at: "2026-12-21",
    source_name: "Example Research"
  }]);
});

Deno.test("rejects non-HTTPS links and malformed items", () => {
  const xml = \`<rss><channel>
    <item><title>Unsafe</title><link>javascript:alert(1)</link></item>
    <item><title>Broken</title><link>not a url</link></item>
    <item><title>Safe</title><link>https://example.com/article</link></item>
  </channel></rss>\`;
  assertEquals(parseGoogleNewsRss(xml).map(item => item.title), ["Safe"]);
});

Deno.test("deduplicates links and respects the result limit", () => {
  const xml = \`<rss><channel>
    <item><title>One</title><link>https://example.com/1</link></item>
    <item><title>Duplicate</title><link>https://example.com/1</link></item>
    <item><title>Two</title><link>https://example.com/2</link></item>
  </channel></rss>\`;
  assertEquals(parseGoogleNewsRss(xml, 1).map(item => item.title), ["One"]);
});

Deno.test("handles invalid numeric XML entities without throwing", () => {
  const xml = \`<rss><channel><item><title>Safe &#999999999; title</title><link>https://example.com/a</link></item></channel></rss>\`;
  assertEquals(parseGoogleNewsRss(xml)[0]?.title, "Safe title");
});
