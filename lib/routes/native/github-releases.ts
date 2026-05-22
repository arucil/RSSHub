import type { Route } from '@/types';
import { ViewType } from '@/types';
import { proxyFeed } from './_shared';

async function handler(ctx) {
    const owner = ctx.req.param('owner');
    const repo = ctx.req.param('repo');
    if (!owner || !repo || !/^[\w.-]+$/.test(owner) || !/^[\w.-]+$/.test(repo)) {
        throw new Error(`Invalid GitHub owner/repo "${owner}/${repo}".`);
    }
    const url = `https://github.com/${owner}/${repo}/releases.atom`;
    return await proxyFeed(`native:gh-releases:${owner}/${repo}`, url, `${owner}/${repo} releases`);
}

export const route: Route = {
    path: '/github-releases/:owner/:repo',
    categories: ['programming'],
    view: ViewType.Articles,
    example: '/native/github-releases/rust-lang/rust',
    parameters: {
        owner: { description: 'GitHub user or organization' },
        repo: { description: 'Repository name' },
    },
    features: {
        requireConfig: false,
        requirePuppeteer: false,
        antiCrawler: false,
        supportBT: false,
        supportPodcast: false,
        supportScihub: false,
    },
    name: 'Native RSS Proxy — GitHub releases',
    maintainers: ['arucil'],
    handler,
    description: `Fetches a repo's official \`/releases.atom\` feed (no API token needed).

Example: \`/native/github-releases/rust-lang/rust?format=json\`.`,
};
