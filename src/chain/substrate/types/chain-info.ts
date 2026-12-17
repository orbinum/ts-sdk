/** The chain's name, runtime spec version, SS58 prefix and native token symbol and decimals. */
export type ChainInfo = {
    name: string;
    version: string;
    ss58Prefix: number;
    symbol: string;
    decimals: number;
};
