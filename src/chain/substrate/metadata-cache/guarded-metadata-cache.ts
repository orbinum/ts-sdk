import type { MetadataCache } from './metadata-cache';

/**
 * PAPI's `createClient` metadata hooks over `cache`, which can never throw into the
 * client: a read error reads as a miss and a write error is ignored (a cache that
 * cannot write misses next time). Keys are `scope|codeHash` when `scope` (the
 * endpoint) is given, so metadata one node served is never trusted for another.
 */
export function guardedMetadataCache(
    cache: MetadataCache,
    scope?: string
): {
    getMetadata: (codeHash: string) => Promise<Uint8Array | null>;
    setMetadata: (codeHash: string, metadata: Uint8Array) => void;
} {
    const key = (codeHash: string) => (scope ? `${scope}|${codeHash}` : codeHash);
    return {
        getMetadata: async (codeHash) => {
            try {
                const hit = await cache.get(key(codeHash));
                return hit instanceof Uint8Array && hit.length > 0 ? hit : null;
            } catch {
                return null;
            }
        },
        setMetadata: (codeHash, metadata) => {
            try {
                void Promise.resolve(cache.set(key(codeHash), metadata)).catch(() => {});
            } catch {
                return;
            }
        },
    };
}
