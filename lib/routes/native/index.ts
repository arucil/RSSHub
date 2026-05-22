import type { Route } from '@/types';
import { ViewType } from '@/types';
import cache from '@/utils/cache';
import parser from '@/utils/rss-parser';
import { parseDate } from '@/utils/parse-date';

interface FeedDef {
    name: string;
    url: string;
}

const FEEDS: Record<string, FeedDef> = {
    lobsters: { name: 'Lobsters', url: 'https://lobste.rs/rss' },
    'hn-best': { name: 'Hacker News Best', url: 'https://hnrss.org/best' },
    'hn-newest': { name: 'Hacker News Newest', url: 'https://hnrss.org/newest' },
    'hn-show': { name: 'Show HN', url: 'https://hnrss.org/show' },
    'hn-ask': { name: 'Ask HN', url: 'https://hnrss.org/ask' },
    'rust-blog': { name: 'Rust Blog', url: 'https://blog.rust-lang.org/feed.xml' },
    twir: { name: 'This Week in Rust', url: 'https://this-week-in-rust.org/rss.xml' },
    'go-blog': { name: 'The Go Blog', url: 'https://go.dev/blog/feed.atom' },
    bytebytego: { name: 'ByteByteGo', url: 'https://blog.bytebytego.com/feed' },
    'pragmatic-engineer': { name: 'The Pragmatic Engineer', url: 'https://newsletter.pragmaticengineer.com/feed' },
    'anthropic-news': { name: 'Anthropic News', url: 'https://www.anthropic.com/news/rss.xml' },
    'openai-news': { name: 'OpenAI News', url: 'https://openai.com/news/rss.xml' },
    'daily-dev': { name: 'daily.dev Popular', url: 'https://api.daily.dev/articles/rss?ranking=POPULARITY' },
    'arxiv-cs-pl': { name: 'arXiv cs.PL (Programming Languages)', url: 'https://export.arxiv.org/rss/cs.PL' },
    'arxiv-cs-lg': { name: 'arXiv cs.LG (Machine Learning)', url: 'https://export.arxiv.org/rss/cs.LG' },
    'arxiv-cs-cl': { name: 'arXiv cs.CL (Computation and Language)', url: 'https://export.arxiv.org/rss/cs.CL' },
};

async function handler(ctx) {
    const slug = ctx.req.param('slug');
    const feed = FEEDS[slug];
    if (!feed) {
        const available = Object.keys(FEEDS).sort().join(', ');
        throw new Error(`Unknown native source slug "${slug}". Available: ${available}`);
    }

    const parsed = await cache.tryGet(`native:${slug}`, async () => {
        const result = await parser.parseURL(feed.url);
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
        title: parsed?.title || feed.name,
        link: parsed?.link || feed.url,
        description: parsed?.description || `Native RSS proxy: ${feed.name}`,
        item: parsed?.items || [],
    };
}

export const route: Route = {
    path: '/:slug',
    categories: ['programming'],
    view: ViewType.Articles,
    example: '/native/lobsters',
    parameters: {
        slug: {
            description: `Source slug. One of: ${Object.keys(FEEDS).sort().join(', ')}`,
        },
    },
    features: {
        requireConfig: false,
        requirePuppeteer: false,
        antiCrawler: false,
        supportBT: false,
        supportPodcast: false,
        supportScihub: false,
    },
    name: 'Native RSS Proxy',
    maintainers: ['arucil'],
    handler,
    description: `Slim pass-through for native RSS/Atom feeds whose dedicated RSSHub routes were removed from master or never existed.

Available slugs: ${Object.keys(FEEDS).sort().join(', ')}.

Example: \`/native/lobsters?format=json\` returns Lobsters top stories as JSON Feed.`,
};
