/**
 * A token moving between two addresses, as one log records it. `amount` is the units
 * moved: the ERC-20 amount, 1 for an ERC-721 token, the ERC-1155 value. `tokenId` is
 * the ERC-721 or ERC-1155 id, or null for ERC-20.
 */
export interface DecodedTokenTransfer {
    token: string;
    standard: 'erc20' | 'erc721' | 'erc1155';
    from: string;
    to: string;
    amount: bigint;
    tokenId: bigint | null;
}
