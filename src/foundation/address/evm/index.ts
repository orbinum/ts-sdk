/**
 * 20-byte EVM addresses: parsing, normalizing, cleaning and validating them, including their EIP-55 checksum.
 */
export { cleanEvmAddress } from './clean-evm-address';
export { EVM_ADDRESS_BYTES } from './evm-address-bytes';
export { EVM_HEX_PATTERN } from './evm-hex-pattern';
export { hasValidEvmChecksum } from './has-valid-evm-checksum';
export { isEvmAddress } from './is-evm-address';
export { normalizeEvmAddress } from './normalize-evm-address';
export { parseEvmAddress } from './parse-evm-address';
