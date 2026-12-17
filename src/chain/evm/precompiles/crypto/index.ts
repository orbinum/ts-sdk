/**
 * The cryptographic precompiles, called with raw input (no ABI selector) through
 * `eth_call`. Gas is metered by the EVM; for off-chain operations the `@noble/*`
 * libraries are the better tool.
 */
export { CryptoPrecompiles } from './crypto-precompiles';
export { curve25519Add, curve25519ScalarMul } from './curve25519';
export { ecRecover, ecRecoverPublicKey } from './ecdsa';
export { identity, ripemd160, sha256, sha3Fips256 } from './hash';
