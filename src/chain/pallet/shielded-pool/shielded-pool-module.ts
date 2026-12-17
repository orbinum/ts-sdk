import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../client/types';
import type { SubstrateClient } from '../../substrate/client';
import type { SubmitOptions } from '../../tx';
import { claimFees, shield } from './calls';
import {
    readIsKnownRoot,
    readLeaf,
    readMinSpendFee,
    readSpendFeeBytes,
    readSpendWorkBits,
    readPendingFees,
    readTaggedMemosFromLeaf,
    readTreeSize,
} from './storage';
import type { ClaimFeesParams, ShieldParams } from './types';

/**
 * The shielded pool bound to one client: a facade over the calls and the reads.
 * Transactions are built through polkadot-api's UnsafeApi (metadata-driven), so the node
 * must be reachable on first use. Spends (`private_transfer`, `unshield`,
 * `bound_spend`) are not here: building one needs the wallet's keys and proof, so a wallet
 * submits them (`@orbinum/wallet-sdk`); the chain takes them only unsigned.
 */
export class ShieldedPoolModule {
    constructor(private readonly substrate: SubstrateClient) {}

    shield(
        params: ShieldParams,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return shield(this.substrate, params, signer, options);
    }

    claimFees(
        params: ClaimFeesParams,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return claimFees(this.substrate, params, signer, options);
    }

    pendingFees(account: string, assetId: number): Promise<bigint> {
        return readPendingFees(this.substrate, account, assetId);
    }

    minSpendFee(): Promise<bigint> {
        return readMinSpendFee(this.substrate);
    }

    spendFeeBytes(): Promise<number> {
        return readSpendFeeBytes(this.substrate);
    }

    spendWorkBits(): Promise<number> {
        return readSpendWorkBits(this.substrate);
    }

    isKnownRoot(
        root: string,
        options: { minBlocksLeft?: number | undefined } = {}
    ): Promise<boolean> {
        return readIsKnownRoot(this.substrate, root, options.minBlocksLeft ?? 0);
    }

    treeSize(): Promise<number> {
        return readTreeSize(this.substrate);
    }

    taggedMemosFromLeaf(): Promise<number | null> {
        return readTaggedMemosFromLeaf(this.substrate);
    }

    leaf(index: number): Promise<string | null> {
        return readLeaf(this.substrate, index);
    }
}
