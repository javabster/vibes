import { XMLParser } from 'fast-xml-parser';
import { Feed, FeedItem } from './types';
import { generateId } from './storage';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  // Keep CDATA/entities as text; don't coerce types so ids stay strings.
  parseTagValue: false,
});

/** Strip HTML tags and decode a few common entities to plain text. */
function htmlToText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function asText(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && '#text' in (value as any)) {
    return String((value as any)['#text'] ?? '');
  }
  return String(value);
}

function asArray<T>(value: T | T[] | undefined): T[] {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

/** Atom <link> can be a string, an object with @_href, or an array of those. */
function atomLink(link: unknown): string {
  for (const l of asArray(link as any)) {
    if (typeof l === 'string') return l;
    if (l && typeof l === 'object') {
      const rel = (l as any)['@_rel'];
      const href = (l as any)['@_href'];
      if (href && (!rel || rel === 'alternate')) return String(href);
    }
  }
  const first = asArray(link as any)[0];
  return first && typeof first === 'object' ? String((first as any)['@_href'] ?? '') : '';
}

/**
 * Fetch and parse a single feed into normalized items.
 * Supports RSS 2.0 (channel/item) and Atom (feed/entry).
 * Throws on network/parse failure — callers handle per-feed errors.
 */
export async function fetchFeedItems(feed: Feed): Promise<FeedItem[]> {
  const res = await fetch(feed.url, { headers: { Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const xml = await res.text();
  const doc = parser.parse(xml);

  // RSS 2.0
  if (doc?.rss?.channel) {
    const items = asArray(doc.rss.channel.item);
    return items.map((it: any): FeedItem => {
      const link = asText(it.link);
      const rawContent = asText(it['content:encoded']) || asText(it.description) || '';
      return {
        id: asText(it.guid) || link || asText(it.title),
        feedId: feed.id,
        feedTitle: feed.title,
        title: htmlToText(asText(it.title)),
        content: htmlToText(rawContent),
        link,
        publishedAt: asText(it.pubDate) || null,
      };
    });
  }

  // Atom
  if (doc?.feed) {
    const entries = asArray(doc.feed.entry);
    return entries.map((en: any): FeedItem => {
      const link = atomLink(en.link);
      const rawContent = asText(en.content) || asText(en.summary) || '';
      return {
        id: asText(en.id) || link || asText(en.title),
        feedId: feed.id,
        feedTitle: feed.title,
        title: htmlToText(asText(en.title)),
        content: htmlToText(rawContent),
        link,
        publishedAt: asText(en.updated) || asText(en.published) || null,
      };
    });
  }

  throw new Error('Unrecognized feed format');
}

export type FeedFetchResult = {
  items: FeedItem[];
  errors: { feedTitle: string; message: string }[];
};

/**
 * Fetch all feeds. New items only (newer than each feed's lastFetchedAt, or all
 * on first fetch), deduped by item id. A failing feed is recorded in `errors`
 * and never aborts the others.
 */
export async function fetchNewItems(feeds: Feed[], seenIds?: Set<string>): Promise<FeedFetchResult> {
  const errors: FeedFetchResult['errors'] = [];
  const seen = new Set<string>();
  const items: FeedItem[] = [];

  await Promise.all(
    feeds.map(async feed => {
      try {
        const fetched = await fetchFeedItems(feed);
        const since = feed.lastFetchedAt ? Date.parse(feed.lastFetchedAt) : null;
        for (const item of fetched) {
          if (seen.has(item.id)) continue;
          if (seenIds?.has(item.id)) continue; // already consumed by a past episode
          if (since && item.publishedAt) {
            const t = Date.parse(item.publishedAt);
            if (!Number.isNaN(t) && t <= since) continue;
          }
          seen.add(item.id);
          items.push(item);
        }
      } catch (e) {
        errors.push({ feedTitle: feed.title, message: e instanceof Error ? e.message : 'fetch failed' });
      }
    })
  );

  return { items, errors };
}

export { generateId };
