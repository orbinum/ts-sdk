/** A key rotation: the new key, its `signBindKey` proof, and the bound key's `signRotateKey` consent for `nonce`. */
export type KeyRotation = {
    publicKey: Uint8Array;
    proof: Uint8Array;
    consent: Uint8Array;
    nonce: number;
};
