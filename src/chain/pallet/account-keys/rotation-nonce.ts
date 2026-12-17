import type { SubstrateClient } from '../../substrate/client';

/**
 * The nonce `account`'s next extrinsic carries (`system_accountNextIndex`, which counts its
 * transactions waiting in the node's pool): the nonce a key rotation's consent names
 * (`rotateKey`).
 */
export async function rotationNonce(substrate: SubstrateClient, account: string): Promise<number> {
    const nonce = await substrate.request<number>('system_accountNextIndex', [account]);
    if (!Number.isInteger(nonce) || nonce < 0) {
        throw new Error('accountKeys.rotationNonce: the node did not answer a nonce');
    }
    return nonce;
}
