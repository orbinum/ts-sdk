import { extractPoolRejection } from './extract-pool-rejection';
import type { PoolRejection } from './pool-rejection';
import { POOL_REJECTIONS } from './pool-rejections';

/** The named pool-admission rejection inside a raw error, or null. */
export function poolRejectionName(raw: string): PoolRejection | null {
    const code = extractPoolRejection(raw);
    const byCode: Readonly<Record<number, PoolRejection>> = POOL_REJECTIONS;
    return code === null ? null : (byCode[code] ?? null);
}
