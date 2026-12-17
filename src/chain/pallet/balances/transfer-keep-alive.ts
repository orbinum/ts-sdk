import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../client/types';
import type { SubstrateClient } from '../../substrate/client';
import { callUnsafeTx, resolveTx } from '../../tx';
import type { SubmitOptions } from '../../tx';
import { toSs58 } from '../shared';

/**
 * Sends `value` planck to `dest`, refused by the chain if it would leave the sender
 * below the existential deposit (`Balances.transfer_keep_alive`).
 */
export function transferKeepAlive(
    substrate: SubstrateClient,
    dest: string,
    value: bigint,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    if (typeof value !== 'bigint' || value <= 0n) {
        throw new Error(
            `balances.transferKeepAlive.value: expected a positive bigint, got ${value}`
        );
    }
    const args = { dest: toSs58(dest, 'balances.transferKeepAlive.dest'), value };
    const tx = callUnsafeTx(resolveTx(substrate.unsafe, 'Balances', 'transfer_keep_alive'), args);
    return substrate.submitSigned(tx, signer, options);
}
