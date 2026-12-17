import type { SubstrateClient } from '../../../../../substrate/client';
import { toSs58 } from '../../../../shared';
import { openModeMinSelfBond } from '../../constants';
import type { Admission } from '../../types';
import { stakingReads } from '../staking-reads';

/** Admission mode, and `account`'s allowlist entry and ban, checked against the block after the best one, where a transaction sent now lands. */
export async function readAdmission(
    substrate: SubstrateClient,
    account: string
): Promise<Admission> {
    const who = toSs58(account, 'staking.admission');
    const { query, constants } = stakingReads(substrate);
    const { ValidatorSet, System } = query;
    const best = { at: 'best' } as const;
    const [mode, approved, ban, now, version] = await Promise.all([
        ValidatorSet.Mode.getValue(best),
        ValidatorSet.ApprovedValidators.getValue(best),
        ValidatorSet.Bans.getValue(who, best),
        System.Number.getValue(best),
        constants.System.Version(),
    ]);
    return {
        mode: mode.type,
        approved: approved.includes(who),
        ban: !ban ? null : ban.type === 'Permanent' ? 'permanent' : { until: Number(ban.value) },
        now: now + 1,
        openFloor: openModeMinSelfBond(version.spec_name),
    };
}
