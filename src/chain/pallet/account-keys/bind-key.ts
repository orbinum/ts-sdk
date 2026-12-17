import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import { ML_DSA_44, toHex } from '../../../foundation';
import type { TxResult } from '../../client/types';
import type { SubstrateClient } from '../../substrate/client';
import { callUnsafeTx, resolveTx } from '../../tx';
import type { SubmitOptions } from '../../tx';

/**
 * Registers the first ML-DSA-44 key for the signer's account (`AccountKeys.bind_key`): `proof` is
 * the key's signature over `genesis_hash ‖ account` (`@orbinum/crypto`'s `signBindKey`). The
 * account keeps its address and funds, and its classical key keeps signing (MetaMask, Hardhat,
 * Phantom) until the chain switches classical signatures off; from then on the registered key
 * signs for it. `lockClassical` does not wait for the switch. Signed by the account's current
 * key. An account with a registered key replaces it with `rotateKey`: the chain refuses a
 * second `bind_key` (`AlreadyBound`). Throws for a key or proof of the wrong length.
 */
export function bindKey(
    substrate: SubstrateClient,
    publicKey: Uint8Array,
    proof: Uint8Array,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    if (publicKey.length !== ML_DSA_44.publicKeyBytes) {
        throw new Error(
            `accountKeys.bindKey.publicKey: expected ${ML_DSA_44.publicKeyBytes} bytes`
        );
    }
    if (proof.length !== ML_DSA_44.signatureBytes) {
        throw new Error(`accountKeys.bindKey.proof: expected ${ML_DSA_44.signatureBytes} bytes`);
    }
    const args = {
        key: { type: 'MlDsa44', value: toHex(publicKey) },
        proof: { type: 'MlDsa44', value: toHex(proof) },
    };
    const tx = callUnsafeTx(resolveTx(substrate.unsafe, 'AccountKeys', 'bind_key'), args);
    return substrate.submitSigned(tx, signer, options);
}
