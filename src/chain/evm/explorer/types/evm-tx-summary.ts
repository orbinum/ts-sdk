/**
 * A transaction in an address or block listing. `to` is null for a contract creation
 * (`isContractCreation`, `contractAddress`); `value` and `gasPrice` are `0x` hex wei.
 * `status` is true on receipt status `0x1` and ALSO when no receipt could be read,
 * since a transaction still in the pool has not failed: optimistic by design, the
 * opposite default from `EvmTransaction.status`, so read it as "not known to have
 * failed", never as confirmed success.
 */
export interface EvmTxSummary {
    hash: string;
    blockNumber: number;
    timestamp: number | null;
    from: string;
    to: string | null;
    value: string;
    input: string;
    gasUsed: number;
    gasPrice: string;
    status: boolean;
    isContractCreation: boolean;
    contractAddress: string | null;
}
