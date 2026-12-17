import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../client/types';
import type { SubstrateClient } from '../../../substrate/client';
import type { SubmitOptions } from '../../../tx';
import {
    adjustPoolDeposit,
    applySlash,
    bondExtra,
    bondExtraOther,
    chill,
    claimCommission,
    claimPayout,
    claimPayoutOther,
    create,
    createWithPoolId,
    join,
    nominate,
    poolWithdrawUnbonded,
    setClaimPermission,
    setCommission,
    setCommissionChangeRate,
    setCommissionClaimPermission,
    setCommissionMax,
    setMetadata,
    setState,
    unbond,
    updateRoles,
    withdrawUnbonded,
} from './calls';
import {
    readPointsToBalance,
    readPool,
    readPoolMember,
    readPoolPendingRewards,
    readPoolPendingSlashes,
    readPools,
    readPoolsConfig,
} from './storage';
import type {
    ClaimPermission,
    CommissionChangeRate,
    CommissionClaimPermission,
    CreatePoolParams,
    NewPoolCommission,
    Pool,
    PoolBondExtra,
    PoolMember,
    PoolPendingSlash,
    PoolProfile,
    PoolRolesUpdate,
    PoolsConfig,
    PoolState,
    PoolSummary,
} from './types';

/**
 * Nomination pools bound to one client: a facade over the reads and the calls.
 * `pendingSlashes` are worth showing before someone joins, since a new member pays a
 * share too.
 */
export class NominationPoolsModule {
    constructor(private readonly substrate: SubstrateClient) {}

    config(): Promise<PoolsConfig> {
        return readPoolsConfig(this.substrate);
    }

    pools(): Promise<PoolSummary[]> {
        return readPools(this.substrate);
    }

    pool(id: number): Promise<Pool | null> {
        return readPool(this.substrate, id);
    }

    member(account: string): Promise<PoolMember | null> {
        return readPoolMember(this.substrate, account);
    }

    pendingRewards(account: string): Promise<bigint> {
        return readPoolPendingRewards(this.substrate, account);
    }

    pendingSlashes(id: number): Promise<PoolPendingSlash[]> {
        return readPoolPendingSlashes(this.substrate, id);
    }

    pointsToBalance(id: number, points: bigint): Promise<bigint> {
        return readPointsToBalance(this.substrate, id, points);
    }

    join(
        amount: bigint,
        id: number,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return join(this.substrate, amount, id, signer, options);
    }

    bondExtra(
        extra: PoolBondExtra,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return bondExtra(this.substrate, extra, signer, options);
    }

    bondExtraOther(
        member: string,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return bondExtraOther(this.substrate, member, signer, options);
    }

    claimPayout(signer: SubstrateSigner, options?: SubmitOptions): Promise<TxResult> {
        return claimPayout(this.substrate, signer, options);
    }

    claimPayoutOther(
        member: string,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return claimPayoutOther(this.substrate, member, signer, options);
    }

    unbond(
        member: string,
        points: bigint,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return unbond(this.substrate, member, points, signer, options);
    }

    withdrawUnbonded(
        member: string,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return withdrawUnbonded(this.substrate, member, signer, options);
    }

    poolWithdrawUnbonded(
        id: number,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return poolWithdrawUnbonded(this.substrate, id, signer, options);
    }

    setClaimPermission(
        permission: ClaimPermission,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return setClaimPermission(this.substrate, permission, signer, options);
    }

    create(
        params: CreatePoolParams,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return create(this.substrate, params, signer, options);
    }

    createWithPoolId(
        params: CreatePoolParams,
        id: number,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return createWithPoolId(this.substrate, params, id, signer, options);
    }

    adjustPoolDeposit(
        id: number,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return adjustPoolDeposit(this.substrate, id, signer, options);
    }

    applySlash(
        member: string,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return applySlash(this.substrate, member, signer, options);
    }

    nominate(
        id: number,
        validators: string[],
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return nominate(this.substrate, id, validators, signer, options);
    }

    setState(
        id: number,
        state: PoolState,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return setState(this.substrate, id, state, signer, options);
    }

    updateRoles(
        id: number,
        roles: PoolRolesUpdate,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return updateRoles(this.substrate, id, roles, signer, options);
    }

    setMetadata(
        id: number,
        profile: PoolProfile,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return setMetadata(this.substrate, id, profile, signer, options);
    }

    chill(id: number, signer: SubstrateSigner, options?: SubmitOptions): Promise<TxResult> {
        return chill(this.substrate, id, signer, options);
    }

    setCommission(
        id: number,
        next: NewPoolCommission | null,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return setCommission(this.substrate, id, next, signer, options);
    }

    setCommissionMax(
        id: number,
        max: number,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return setCommissionMax(this.substrate, id, max, signer, options);
    }

    setCommissionChangeRate(
        id: number,
        rate: CommissionChangeRate,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return setCommissionChangeRate(this.substrate, id, rate, signer, options);
    }

    claimCommission(
        id: number,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return claimCommission(this.substrate, id, signer, options);
    }

    setCommissionClaimPermission(
        id: number,
        permission: CommissionClaimPermission | null,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return setCommissionClaimPermission(this.substrate, id, permission, signer, options);
    }
}
