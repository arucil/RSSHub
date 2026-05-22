import type { Namespace } from '@/types';

export const namespace: Namespace = {
    name: 'Native RSS Proxy',
    url: 'github.com/arucil/RSSHub',
    lang: 'en',
    description: `
Thin pass-through for native RSS/Atom feeds whose dedicated RSSHub routes were
removed from master or never existed. One handler dispatches by slug.

Useful for tech digest aggregation where the source already publishes RSS and
the only thing missing is JSON Feed conversion + caching.
`,
};
