/** 4-byte selectors (`0x` + 8 hex) of the token getters a reader calls. */
export const ERC_SELECTORS = {
    name: '0x06fdde03',
    symbol: '0x95d89b41',
    decimals: '0x313ce567',
    totalSupply: '0x18160ddd',
    balanceOf: '0x70a08231',
    tokenURI: '0xc87b56dd',
    uri: '0x0e89341c',
    baseURI: '0x6c0360eb',
    supportsInterface: '0x01ffc9a7',
} as const;
