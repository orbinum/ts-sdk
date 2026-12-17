import type { AccessListEntry } from './access-list-entry';

/**
 * A type-2 (EIP-1559) transaction: what a wallet signs to call or pay from an EVM
 * account. Amounts in wei, which on Orbinum is planck (18 decimals). `chainId` is the
 * chain's EIP-155 id (`eth_chainId`), binding the signature to one chain; `gas` is the
 * gas limit; `to` is a 20-byte `0x` address, or `null` to deploy `data` as a contract;
 * `data` is the calldata (or init code) as `0x` hex, `'0x'` for none.
 */
export interface Eip1559Transaction {
    chainId: bigint;
    nonce: bigint;
    maxPriorityFeePerGas: bigint;
    maxFeePerGas: bigint;
    gas: bigint;
    to: string | null;
    value: bigint;
    data: string;
    accessList?: AccessListEntry[];
}
