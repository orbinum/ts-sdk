import type { SubstrateClient } from '../../../../../substrate/client';
import type { CommissionContext } from '../../commission';
import { optionalNumber, toPoolSummary } from '../parse';
import { poolsReads } from '../pools-reads';

/**
 * What the commission rules read for pool `id` (`commission`), at the best block; the
 * transaction lands in a later one. Null when there is no pool `id`.
 */
export async function readCommissionContext(
    substrate: SubstrateClient,
    id: number
): Promise<CommissionContext | null> {
    const { NominationPools, System } = poolsReads(substrate).query;
    const best = { at: 'best' } as const;
    const [bonded, globalMax, block] = await Promise.all([
        NominationPools.BondedPools.getValue(id, best),
        NominationPools.GlobalMaxCommission.getValue(best),
        System.Number.getValue(best),
    ]);
    if (!bonded) return null;
    const pool = toPoolSummary(id, bonded, new Uint8Array());
    return {
        roles: pool.roles,
        commission: pool.commission,
        globalMax: optionalNumber(globalMax),
        block: block + 1,
    };
}
