/**
 * How a wallet presents itself in EIP-6963 discovery: `uuid`, a UUIDv4 new on every
 * page load, telling two announcements of one wallet apart; `name`, for a picker;
 * `icon`, a square `data:` URI image of at least 96×96; `rdns`, a reverse-DNS id stable
 * across loads, how a dapp recognises the wallet.
 */
export interface Eip6963ProviderInfo {
    readonly uuid: string;
    readonly name: string;
    readonly icon: string;
    readonly rdns: string;
}
