/**
 * Signs `message` with the EVM wallet's `personal_sign` (the wallet adds the EIP-191
 * prefix) and returns the 65-byte `r ‖ s ‖ v` signature as `0x` hex.
 */
export type PersonalSign = (message: Uint8Array) => Promise<string>;
