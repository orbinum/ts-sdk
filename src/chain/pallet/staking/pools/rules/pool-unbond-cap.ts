import { addressToAccountIdHex } from '../../../../../foundation';
import type { PoolMember, PoolsConfig, PoolSummary } from '../types';
import { poolDepositorMinBond } from './pool-depositor-min-bond';

const sameAccount = (a: string, b: string) =>
    a === b || (addressToAccountIdHex(a) ?? a) === (addressToAccountIdHex(b) ?? b);

/**
 * The most `member` can unbond now: everything, except for the pool's depositor, who
 * keeps `poolDepositorMinBond` in the pool until it is destroying and everyone else has
 * left.
 */
export function poolUnbondCap(
    member: Pick<PoolMember, 'account' | 'active'>,
    pool: Pick<PoolSummary, 'roles' | 'state' | 'memberCount'>,
    config: PoolsConfig,
    minNominatorBond: bigint
): bigint {
    if (!sameAccount(pool.roles.depositor, member.account)) return member.active;
    if (pool.state === 'Destroying' && pool.memberCount === 1) return member.active;
    const cap = member.active - poolDepositorMinBond(config, minNominatorBond);
    return cap > 0n ? cap : 0n;
}
