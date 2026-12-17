/**
 * The signature over `eip1559SigningHash`, as secp256k1 gives it. `yParity` is the
 * recovery bit, which a type-2 transaction carries as is, not as EIP-155 `v`.
 */
export interface Eip1559Signature {
    r: bigint;
    s: bigint;
    yParity: 0 | 1;
}
