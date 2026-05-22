import type { Route } from '@/types';
import { ViewType } from '@/types';
import { proxyFeed } from './_shared';

async function handler(ctx) {
    const channelId = ctx.req.param('channel_id');
    if (!channelId || !/^UC[\w-]{20,40}$/.test(channelId)) {
        throw new Error(`Invalid YouTube channel_id "${channelId}". Expect "UC..." form (24 chars).`);
    }
    const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
    return await proxyFeed(`native:yt:${channelId}`, url, `YouTube channel ${channelId}`);
}

export const route: Route = {
    path: '/youtube/:channel_id',
    categories: ['multimedia'],
    view: ViewType.Articles,
    example: '/native/youtube/UCXuqSBlHAE6Xw-yeJA0Tunw',
    parameters: {
        channel_id: {
            description: 'YouTube channel ID (the `UC...` form). Find it under channel page source or via tools like commentpicker.com.',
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
    name: 'Native RSS Proxy — YouTube channel',
    maintainers: ['arucil'],
    handler,
    description: `Fetches a YouTube channel's official video feed via \`youtube.com/feeds/videos.xml?channel_id=...\`.

Only the \`UC...\` form is accepted — \`@handle\` or \`/c/name\` URLs need resolving to channel_id first (see YouTube Data API or 3rd-party tools).

Example: \`/native/youtube/UCXuqSBlHAE6Xw-yeJA0Tunw?format=json\` (Linus Tech Tips).`,
};
