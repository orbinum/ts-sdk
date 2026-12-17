/**
 * Function selectors of the `BalancesPrecompile` (0x0802, source
 * frame/evm/precompile/balances/src/lib.rs): `transfer(bytes32,uint256)`,
 * `0x6a467394`, and `transferKeepAlive(bytes32,uint256)`, `0xac6ac4c4`.
 */
export const BALANCES_SEL = {
    TRANSFER: new Uint8Array([0x6a, 0x46, 0x73, 0x94]),
    TRANSFER_KEEP_ALIVE: new Uint8Array([0xac, 0x6a, 0xc4, 0xc4]),
} as const;
