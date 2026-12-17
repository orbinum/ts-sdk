/** Orbinum's EVM precompiles: addresses and selectors, ABI encoding, calldata decoding, and bindings for the cryptographic ones. The shielded pool's (`0x0801`) is retired: a shield is the pallet's extrinsic. */
export { decodeUint, encode } from './abi';
export type { AbiParam } from './abi';
export { BALANCES_SEL, getPrecompileLabel, KNOWN_PRECOMPILES, PRECOMPILE_ADDR } from './addresses';
export { CryptoPrecompiles } from './crypto';
export { decodePrecompileCalldata } from './decode';
export type { DecodedPrecompile, PrecompileMethod } from './decode';
export type { EvmSigner, EvmTxRequest, KnownPrecompileInfo } from './types';
