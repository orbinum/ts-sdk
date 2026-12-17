import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../client/types';
import type { SubstrateClient } from '../../../substrate/client';
import type { SubmitOptions } from '../../../tx';
import { privateMemberAddress } from './account';
import { setPrivate } from './calls';
import { privateEntryRefusal, privateExitRefusalOf } from './checks';
import {
    readExitUnbondingEras,
    readMinPrivateEntry,
    readPrivatePool,
    readPrivatePoolOfAsset,
    readPrivatePools,
    readPrivateQuote,
} from './storage';
import type {
    PrivateEntryRefusal,
    PrivateExitRefusal,
    PrivatePool,
    PrivatePoolQuote,
} from './types';

/**
 * Private staking bound to one client: a facade over the reads, the entry and exit
 * checks (`privateEntryRefusal`, `privateExitRefusalOf`) and `setPrivate`.
 * `memberAddress` is the pool's private member, the account a bound spend into it pays.
 */
export class PrivateStakingModule {
    constructor(private readonly substrate: SubstrateClient) {}

    pool(poolId: number): Promise<PrivatePool | null> {
        return readPrivatePool(this.substrate, poolId);
    }

    pools(): Promise<PrivatePool[]> {
        return readPrivatePools(this.substrate);
    }

    poolOfAsset(assetId: number): Promise<number | null> {
        return readPrivatePoolOfAsset(this.substrate, assetId);
    }

    minEntry(): Promise<bigint> {
        return readMinPrivateEntry(this.substrate);
    }

    quote(poolId: number): Promise<PrivatePoolQuote | null> {
        return readPrivateQuote(this.substrate, poolId);
    }

    exitUnbondingEras(): Promise<number> {
        return readExitUnbondingEras(this.substrate);
    }

    memberAddress(poolId: number): string {
        return privateMemberAddress(poolId);
    }

    entryRefusal(
        poolId: number,
        amount: bigint,
        assetId?: number | bigint
    ): Promise<PrivateEntryRefusal | null> {
        return privateEntryRefusal(this.substrate, poolId, amount, assetId);
    }

    exitRefusal(
        poolId: number,
        shares: bigint,
        fee: bigint,
        minValue: bigint
    ): Promise<PrivateExitRefusal | null> {
        return privateExitRefusalOf(this.substrate, poolId, shares, fee, minValue);
    }

    setPrivate(
        poolId: number,
        enabled: boolean,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return setPrivate(this.substrate, poolId, enabled, signer, options);
    }
}
