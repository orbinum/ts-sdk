import type { HexString } from '../../values';

/**
 * The chain the wallet is on, as `orbinum_chain` reports it: `name` (`Orbinum`,
 * `Orbinum Testnet`, or the dev chain's), `genesisHash`, which identifies it beyond
 * doubt (compare this, not `name`), and `evmChainId`, the EIP-155 id EVM transactions
 * are signed for (270 mainnet, 2700 testnet, 42 dev).
 */
export interface OrbinumChainInfo {
    name: string;
    genesisHash: HexString;
    evmChainId: number;
    ss58Prefix: number;
    token: { symbol: string; decimals: number };
}
