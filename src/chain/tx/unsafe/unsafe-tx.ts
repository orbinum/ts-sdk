import type { TxFinalizedPayload } from 'polkadot-api';
import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { UnsafeTxOptions } from '../options';

/**
 * What this package needs of a PAPI transaction, declared because the untyped path has
 * no descriptors to instantiate PAPI's own `Transaction` with. Hand-written, so
 * `tests/chain/unsafe-tx.types.test.ts` pins it against PAPI's real type and drift
 * breaks the typecheck rather than signing. `decodedCall` is the call as PAPI decoded
 * it: `{ type: pallet, value: { type: call, value: args } }`.
 */
export interface UnsafeTx {
    getEstimatedFees?(creator: SubstrateSigner, options?: UnsafeTxOptions): Promise<bigint>;
    createAndSubmit(
        creator: SubstrateSigner,
        options?: UnsafeTxOptions
    ): Promise<TxFinalizedPayload>;
    createSubmitAndWatch(
        creator: SubstrateSigner,
        options?: UnsafeTxOptions
    ): {
        subscribe(observer: {
            next(event: { type: string }): void;
            error(err: unknown): void;
        }): unknown;
    };
    getBareTx(): Promise<Uint8Array>;
    getEncodedData(): Promise<Uint8Array>;
    decodedCall: unknown;
}
