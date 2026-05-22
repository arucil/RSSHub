import type { Route } from '@/types';
import { ViewType } from '@/types';
import { proxyFeed } from './_shared';

async function handler(ctx) {
    const handle = ctx.req.param('handle');
    if (!handle || !/^[a-z0-9-]+$/i.test(handle)) {
        throw new Error(`Invalid Substack handle "${handle}". Expect alphanumeric + hyphens (e.g. "stratechery").`);
    }
    const url = `https://${handle}.substack.com/feed`;
    return await proxyFeed(`native:substack:${handle}`, url, `${handle} (Substack)`);
}

export const route: Route = {
    path: '/substack/:handle',
    categories: ['blog'],
    view: ViewType.Articles,
    example: '/native/substack/stratechery',
    parameters: {
        handle: {
            description: 'Substack handle — the `<handle>` in `https://<handle>.substack.com`',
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
    name: 'Native RSS Proxy — Substack',
    maintainers: ['arucil'],
    handler,
    description: `Fetches any Substack publication's native /feed endpoint. Works for all Substack-hosted blogs.

Example: \`/native/substack/stratechery?format=json\` → Stratechery feed as JSON.`,
};
