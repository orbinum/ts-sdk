import type { SubstrateClient } from '../../../../../substrate/client';
import { stakingReads } from '../staking-reads';

/** `MinNominatorBond` and `MinValidatorBond` at the best block. */
export async function readMinBonds(
    substrate: SubstrateClient
): Promise<{ nominator: bigint; validator: bigint }> {
    const { Staking } = stakingReads(substrate).query;
    const [nominator, validator] = await Promise.all([
        Staking.MinNominatorBond.getValue({ at: 'best' }),
        Staking.MinValidatorBond.getValue({ at: 'best' }),
    ]);
    return { nominator: BigInt(nominator), validator: BigInt(validator) };
}
