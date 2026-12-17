/**
 * ML-DSA-44 (FIPS 204), the scheme of Orbinum's post-quantum account keys: its scheme
 * byte (`0x01`, named in the account hash and in every key and signature on the chain)
 * and its sizes.
 */
export const ML_DSA_44 = {
    scheme: 0x01,
    publicKeyBytes: 1312,
    signatureBytes: 2420,
} as const;
