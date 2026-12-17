import type { SubstrateClient } from '../../../../../substrate/client';
import { assertU32 } from '../../../../shared';
import { poolAccounts } from '../../accounts';
import type { PoolPendingSlash } from '../../types';
import { poolsReads } from '../pools-reads';

/**
 * Deferred slashes that will reach pool `id` when they apply (`Staking.UnappliedSlashes`
 * naming its bonded account, less those `Staking.CancelledSlashes` covers, since
 * governance may cancel one and staking then skips it): every member at that moment
 * pays a share, including one who joins now. `era` is the era they apply in. Empty when
 * there is no pool `id`.
 */
export async function readPoolPendingSlashes(
    substrate: SubstrateClient,
    id: number
): Promise<PoolPendingSlash[]> {
    assertU32(id, 'pools.pendingSlashes.poolId');
    const { query } = poolsReads(substrate);
    const best = { at: 'best' } as const;
    const bonded = poolAccounts(id).bonded;
    const entries = await query.Staking.UnappliedSlashes.getEntries(best);
    const hits = entries.flatMap(({ keyArgs: [era, [validator, fraction]], value }) => {
        const hit = value?.others.find(([who]) => who === bonded);
        return hit ? [{ era, validator, fraction, amount: BigInt(hit[1]) }] : [];
    });
    const eras = [...new Set(hits.map((h) => h.era))];
    const cancelled = new Map(
        await Promise.all(
            eras.map(
                async (era) =>
                    [era, await query.Staking.CancelledSlashes.getValue(era, best)] as const
            )
        )
    );
    return hits
        .filter(
            (h) =>
                !(cancelled.get(h.era) ?? []).some(([v, f]) => v === h.validator && f >= h.fraction)
        )
        .map(({ era, validator, amount }) => ({ era, validator, amount }));
}
