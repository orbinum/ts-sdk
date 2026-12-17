import type { GetRequest } from './get-request';
import type { PostRequest } from './post-request';

/**
 * A request as the RPC returns it: wrapped in its variant, not flattened. The response
 * is `[{ "Post": { … } }]`, so `result[0].source` is `undefined`: narrow on the key first.
 */
export type IsmpRequest = { Post: PostRequest } | { Get: GetRequest };
