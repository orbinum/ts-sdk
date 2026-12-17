import type { TxResult } from '../../client/types';
import type { UnsafeTxOptions } from './unsafe-tx-options';

/**
 * `UnsafeTxOptions` plus the hooks a wallet UI needs. `onBroadcast` fires when the
 * mempool acknowledges the tx, long before finalization; `onSigned` gets the hash once
 * signed, before anything can drop it. `resolveAt: 'best'` resolves at best-block
 * inclusion with its dispatch result, a few blocks before `'finalized'` (the default);
 * read the state it changed at the best block too. With it, `onFinalized` follows once
 * the tx is final, and `onReorg` fires when it leaves the best chain or its tracking
 * is lost (it may still land), with the error only when it is invalid on the finalized
 * chain and will not land.
 */
export type SubmitOptions = UnsafeTxOptions & {
    onBroadcast?: () => void;
    onSigned?: (txHash: string) => void;
    resolveAt?: 'best' | 'finalized';
    onFinalized?: (result: TxResult) => void;
    onReorg?: (invalid?: unknown) => void;
};
