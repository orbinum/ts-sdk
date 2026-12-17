import type { EvmLog } from './evm-log';

/**
 * What the chain holds for an EVM address: whether it has code, its balance (`0x` hex
 * wei), nonce, code size in bytes (0 for an EOA) and code (cut to 100 bytes plus an
 * ellipsis, `'0x'` for an EOA). `recentLogs` are up to 50 recent logs EMITTED BY the
 * address: `eth_getLogs` filters on the emitting contract, so nothing where it is
 * merely an indexed topic is here, and an EOA gets none; `getTokenTransfers` finds
 * received activity. `address` is as given, not normalised.
 */
export interface EvmAddressInfo {
    address: string;
    isContract: boolean;
    balance: string;
    nonce: number;
    codeSize: number;
    code: string;
    recentLogs: EvmLog[];
}
