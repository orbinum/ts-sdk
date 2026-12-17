import type { PoolProfileRefusal } from '../pallet/staking/pools/metadata';
import type { CommissionRefusal } from '../pallet/staking/pools/types/index';

/** Why the chain would refuse a call: staking, nomination-pool and private-staking reasons. */
export type RefusalReason =
    | 'NotValidator'
    | 'BlocksNominations'
    | 'CommissionAboveMax'
    | 'CommissionBelowMin'
    | 'InNominationPool'
    | 'BelowMinimumBond'
    | 'RemainderBelowRoleMinimum'
    | 'KickLeavesNoTarget'
    | 'BelowMinimumJoin'
    | 'StakesDirectly'
    | 'PoolIdInUse'
    | 'InvalidPoolId'
    | 'NoSuchPool'
    | CommissionRefusal
    | PoolProfileRefusal
    | 'NotRoot'
    | 'PoolNotOpen'
    | 'NotPrivate';
