/** An EVM log as JSON-RPC sends it, numbers as hex. */
export interface RawEvmLog {
    address: string;
    topics: string[];
    data: string;
    blockNumber: string;
    transactionHash: string;
    logIndex: string;
}
