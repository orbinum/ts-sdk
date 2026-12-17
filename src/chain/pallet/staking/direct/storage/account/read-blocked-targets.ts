import type { SubstrateClient } from '../../../../../substrate/client';
import { stakingReads } from '../staking-reads';

/** The `targets` whose validator blocks new nominations (`ValidatorPrefs.blocked`). */
export async function readBlockedTargets(
    substrate: SubstrateClient,
    targets: string[]
): Promise<string[]> {
    const { Validators } = stakingReads(substrate).query.Staking;
    const prefs = await Promise.all(targets.map((t) => Validators.getValue(t, { at: 'best' })));
    return targets.filter((_, i) => prefs[i]?.blocked === true);
}
