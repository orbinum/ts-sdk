import { extractPoolRejection } from './extract-pool-rejection';
import type { PoolRejection } from './pool-rejection';
import { POOL_REJECTIONS } from './pool-rejections';

/** The named pool-admission rejection inside a raw error, or null. */
export function poolRejectionName(raw: string): PoolRejection | null {
    const code = extractPoolRejection(raw);
    return code === null
        ? null
        : ((POOL_REJECTIONS as Record<number, PoolRejection>)[code] ?? null);
}
