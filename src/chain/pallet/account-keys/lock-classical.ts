import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../client/types';
import type { SubstrateClient } from '../../substrate/client';
import { callUnsafeTx, resolveTx } from '../../tx';
import type { SubmitOptions } from '../../tx';

/**
 * Locks classical signatures out of the signer's account (`AccountKeys.lock_classical`), before
 * the chain's switch does it for every account: from then on only its registered post-quantum
 * key signs for it, and an EVM account sends no Ethereum transaction (MetaMask, Hardhat).
 * Irreversible; refused for an account with no registered key. Sign it with the post-quantum
 * key, so the lock only lands once that key is known to work.
 */
export function lockClassical(
    substrate: SubstrateClient,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const tx = callUnsafeTx(resolveTx(substrate.unsafe, 'AccountKeys', 'lock_classical'), {});
    return substrate.submitSigned(tx, signer, options);
}
