import type { Route } from '@/types';
import { ViewType } from '@/types';
import { proxyFeed } from './_shared';

async function handler(ctx) {
    const sub = ctx.req.param('sub');
    const sort = ctx.req.param('sort') ?? 'hot';
    if (!sub || !/^[A-Za-z0-9_]{2,21}$/.test(sub)) {
        throw new Error(`Invalid subreddit name "${sub}".`);
    }
    if (!['hot', 'new', 'top', 'rising', 'controversial'].includes(sort)) {
        throw new Error(`Invalid sort "${sort}". Use one of: hot, new, top, rising, controversial.`);
    }
    const url = sort === 'hot' ? `https://www.reddit.com/r/${sub}/.rss` : `https://www.reddit.com/r/${sub}/${sort}/.rss`;
    return await proxyFeed(`native:reddit:${sub}:${sort}`, url, `r/${sub} (${sort})`);
}

export const route: Route = {
    path: '/reddit/:sub/:sort?',
    categories: ['social-media'],
    view: ViewType.Articles,
    example: '/native/reddit/programming',
    parameters: {
        sub: { description: 'Subreddit name (without the `r/` prefix)' },
        sort: { description: 'Sort order: `hot` (default), `new`, `top`, `rising`, `controversial`' },
    },
    features: {
        requireConfig: false,
        requirePuppeteer: false,
        antiCrawler: false,
        supportBT: false,
        supportPodcast: false,
        supportScihub: false,
    },
    name: 'Native RSS Proxy — Reddit subreddit',
    maintainers: ['arucil'],
    handler,
    description: `Fetches a public subreddit's native \`.rss\` feed. Reddit's anonymous RSS still works for public subs without auth (unlike the API).

Examples:
- \`/native/reddit/programming?format=json\` — r/programming hot
- \`/native/reddit/rust/new?format=json\` — r/rust newest
- \`/native/reddit/MachineLearning/top?format=json\` — r/MachineLearning top`,
};
