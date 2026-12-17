/**
 * An EVM transaction with its receipt, for explorer UIs. `blockHash` is present only
 * when fetched with block context; `to` is null for a contract creation, which sets
 * `contractAddress`; `value` is `0x` hex wei; `gasUsed` and `gasPrice` (wei) are
 * decimal text; `input` is the calldata, `'0x'` for a plain transfer; `timestamp` is
 * the block's, in seconds, or null. `status` is 1 for success and 0 for a revert, and
 * ALSO 0 when no receipt could be read, as for a pending transaction or a failed
 * receipt call: not proof of a revert on its own.
 */
export interface EvmTransaction {
    hash: string;
    blockNumber: number;
    blockHash?: string;
    from: string;
    to: string | null;
    value: string;
    gasUsed: string;
    gasPrice: string;
    nonce: number;
    input: string;
    status: number;
    contractAddress: string | null;
    timestamp: number | null;
}
