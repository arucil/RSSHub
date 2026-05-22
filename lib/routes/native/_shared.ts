import cache from '@/utils/cache';
import parser from '@/utils/rss-parser';
import { parseDate } from '@/utils/parse-date';

/**
 * Fetch an upstream RSS/Atom feed, cache it, and shape it for RSSHub's
 * standard response format.
 *
 * @param cacheKey  unique cache key (e.g. `native:lobsters`, `native:substack:stratechery`)
 * @param url       upstream feed URL to fetch
 * @param fallbackName  used if upstream doesn't supply a title
 */
export async function proxyFeed(cacheKey: string, url: string, fallbackName: string) {
    const parsed = await cache.tryGet(cacheKey, async () => {
        const result = await parser.parseURL(url);
        return {
            title: result.title,
            link: result.link,
            description: result.description,
            items: (result.items || []).map((it: any) => ({
                title: it.title || '',
                link: it.link,
                description: it['content:encoded'] || it.content || it.contentSnippet || it.description || '',
                pubDate: it.isoDate ? parseDate(it.isoDate) : undefined,
                author: it.creator || it.author,
                guid: it.guid || it.link,
            })),
        };
    });

    return {
        title: parsed?.title || fallbackName,
        link: parsed?.link || url,
        description: parsed?.description || `Native RSS proxy: ${fallbackName}`,
        item: parsed?.items || [],
    };
}
