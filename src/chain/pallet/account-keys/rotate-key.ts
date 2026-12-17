import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import { ML_DSA_44, toHex } from '../../../foundation';
import type { TxResult } from '../../client/types';
import type { SubstrateClient } from '../../substrate/client';
import { callUnsafeTx, resolveTx } from '../../tx';
import type { SubmitOptions } from '../../tx';

/** A key rotation: the new key, its `signBindKey` proof, and the bound key's `signRotateKey` consent for `nonce`. */
export type KeyRotation = {
    publicKey: Uint8Array;
    proof: Uint8Array;
    consent: Uint8Array;
    nonce: number;
};

/**
 * Replaces the key registered for the signer's account (`AccountKeys.rotate_key`). `proof` is
 * the new key's signature over `genesis_hash ‖ account` (`signBindKey`); `consent` the
 * registered key's over `genesis_hash ‖ account ‖ nonce ‖ new key` (`@orbinum/crypto`'s
 * `signRotateKey`), for the nonce this extrinsic carries: it is sent with `nonce`, which
 * overrides `options.nonce`. Read the nonce with `rotationNonce` before signing the consent;
 * a transaction of the account landing first spends the nonce, and the chain refuses the
 * rotation (`InvalidConsent`). Throws for a key, proof or consent of the wrong length, or a
 * nonce that is not a u32.
 */
export function rotateKey(
    substrate: SubstrateClient,
    { publicKey, proof, consent, nonce }: KeyRotation,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    if (publicKey.length !== ML_DSA_44.publicKeyBytes) {
        throw new Error(
            `accountKeys.rotateKey.publicKey: expected ${ML_DSA_44.publicKeyBytes} bytes`
        );
    }
    for (const [name, sig] of [
        ['proof', proof],
        ['consent', consent],
    ] as const) {
        if (sig.length !== ML_DSA_44.signatureBytes) {
            throw new Error(
                `accountKeys.rotateKey.${name}: expected ${ML_DSA_44.signatureBytes} bytes`
            );
        }
    }
    if (!Number.isInteger(nonce) || nonce < 0 || nonce > 0xffffffff) {
        throw new Error('accountKeys.rotateKey.nonce: expected a u32');
    }
    const args = {
        key: { type: 'MlDsa44', value: toHex(publicKey) },
        proof: { type: 'MlDsa44', value: toHex(proof) },
        consent: { type: 'MlDsa44', value: toHex(consent) },
    };
    const tx = callUnsafeTx(resolveTx(substrate.unsafe, 'AccountKeys', 'rotate_key'), args);
    return substrate.submitSigned(tx, signer, { ...options, nonce });
}
