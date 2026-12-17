import type { SubstrateClient } from '../../../../substrate/client';
import { readPendingRewards } from '../storage';
import type { PendingPayout } from '../types';

const PAYOUT_SCAN_CONCURRENCY = 8;

/**
 * The eras in `eras` where each validator in `validators` still has an unclaimed
 * reward page, scanned 8 `pending_rewards` calls at a time. One runtime call per
 * (validator, era), up to `historyDepth` eras × 16 targets; index claimed payouts if
 * that gets slow.
 */
export async function pendingPayouts(
    substrate: SubstrateClient,
    validators: string[],
    eras: number[]
): Promise<PendingPayout[]> {
    const pairs = validators.flatMap((validator) => eras.map((era) => ({ validator, era })));
    const pending: PendingPayout[] = [];
    for (let i = 0; i < pairs.length; i += PAYOUT_SCAN_CONCURRENCY) {
        const batch = pairs.slice(i, i + PAYOUT_SCAN_CONCURRENCY);
        const flags = await Promise.all(
            batch.map((p) => readPendingRewards(substrate, p.era, p.validator))
        );
        batch.forEach((p, j) => flags[j] && pending.push(p));
    }
    return pending;
}
