import type { TxFinalizedPayload } from 'polkadot-api';
import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../client/types';
import { assertNotSignedSpend } from '../../pallet/shielded-pool/calls/unsigned-only';
import type { SubmitOptions, UnsafeTxOptions } from '../options';
import { toTxResult } from '../result';
import type { UnsafeTx } from '../unsafe';
import { genesisGuarded } from './genesis-guarded';

/**
 * Signs and submits, resolving at finalization, or at best-block inclusion with
 * `resolveAt: 'best'`; a shielded-pool spend is refused before the signer sees it.
 * With `onBroadcast`, `onSigned` or `resolveAt: 'best'` the tx is watched through
 * `createSubmitAndWatch`, the only stream that shows the mempool acknowledgement and
 * best-block inclusion (polkadot-api 3's `inBestBlock`/`notInBestBlock`, earlier
 * versions' `txBestBlocksState`); otherwise the plain promise path is kept. The first
 * inclusion settles the result; a later reorg goes to `onReorg`. The signer is held to
 * `expectedGenesis` (a genesis hash, any letter case): a transaction a node built for
 * another chain is refused before it is signed. Required, so no caller signs for whatever
 * chain the node serves; `SubstrateClient.submitSigned` passes the chain it pinned.
 */
export function signAndSubmitTx(
    tx: UnsafeTx,
    unguarded: SubstrateSigner,
    expectedGenesis: string,
    options?: SubmitOptions
): Promise<TxResult> {
    try {
        assertNotSignedSpend(tx);
    } catch (e) {
        return Promise.reject(e);
    }
    const { onBroadcast, onSigned, resolveAt, onFinalized, onReorg, ...txOptions } = options ?? {};
    const signer = genesisGuarded(unguarded, expectedGenesis);
    const opts = Object.keys(txOptions).length > 0 ? (txOptions as UnsafeTxOptions) : undefined;
    const atBest = resolveAt === 'best';
    if (!onBroadcast && !onSigned && !atBest) {
        return (
            opts !== undefined ? tx.createAndSubmit(signer, opts) : tx.createAndSubmit(signer)
        ).then(toTxResult);
    }
    return new Promise<TxResult>((resolve, reject) => {
        let resolved = false;
        const stream =
            opts !== undefined
                ? tx.createSubmitAndWatch(signer, opts)
                : tx.createSubmitAndWatch(signer);
        stream.subscribe({
            next(event) {
                if (event.type === 'signed')
                    onSigned?.((event as unknown as { txHash: string }).txHash);
                if (event.type === 'broadcasted') onBroadcast?.();
                const found = (event as { found?: boolean }).found;
                const inBest =
                    event.type === 'inBestBlock' ||
                    (event.type === 'txBestBlocksState' && found === true);
                const leftBest =
                    event.type === 'notInBestBlock' ||
                    (event.type === 'txBestBlocksState' && found === false);
                if (resolved && atBest && leftBest) onReorg?.();
                if (!resolved && (event.type === 'finalized' || (atBest && inBest))) {
                    resolved = true;
                    resolve(toTxResult(event as unknown as TxFinalizedPayload));
                }
                if (event.type === 'finalized' && atBest) {
                    onFinalized?.(toTxResult(event as unknown as TxFinalizedPayload));
                }
            },
            error(e) {
                if (!resolved) reject(e);
                else
                    onReorg?.(
                        (e as { name?: unknown } | null)?.name === 'InvalidTxError' ? e : undefined
                    );
            },
        });
    });
}
