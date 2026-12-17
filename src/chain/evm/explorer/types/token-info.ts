/**
 * ERC-20 metadata read with ABI calls. `address` is lowercase; `name` and `symbol` are
 * empty when unreadable; `decimals` defaults to 18; `totalSupply` is `0x` hex;
 * `isErc20` is true when the contract answers a non-zero `totalSupply`, `symbol` and
 * `decimals`.
 */
export interface TokenInfo {
    address: string;
    name: string;
    symbol: string;
    decimals: number;
    totalSupply: string;
    isErc20: boolean;
}
