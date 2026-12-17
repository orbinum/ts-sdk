import type { PoolCommission } from '../commission';
import type { PoolRoles } from './pool-roles';
import type { PoolState } from './pool-state';

/**
 * A pool as listed: one entry of `BondedPools` with its metadata. `points` are the
 * points issued, tracking the bonded balance 1:1 until a slash; `metadata` is the
 * pool's `set_metadata` as UTF-8 (empty when none), `name` the name in it without
 * unsafe characters, `url` its one `https` link, set by the pool's operators, or null.
 */
export interface PoolSummary {
    id: number;
    state: PoolState;
    points: bigint;
    memberCount: number;
    roles: PoolRoles;
    commission: PoolCommission;
    metadata: string;
    name: string;
    url: string | null;
}
