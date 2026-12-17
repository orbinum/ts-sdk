/**
 * An EVM event log: the emitting contract, its topics (`topics[0]` the event
 * signature hash), its non-indexed data as `0x` hex, and where it was emitted.
 */
export interface EvmLog {
    address: string;
    topics: string[];
    data: string;
    blockNumber: number;
    transactionHash: string;
    logIndex: number;
}
