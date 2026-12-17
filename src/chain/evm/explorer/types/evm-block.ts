/**
 * An EVM block header with its transaction hashes. `timestamp` is in seconds;
 * `gasUsed` and `gasLimit` are decimal text; `miner` is the block's coinbase, the zero
 * address, since priority tips go to the author's validator account, which has no H160.
 */
export interface EvmBlock {
    hash: string;
    number: number;
    timestamp: number;
    transactions: string[];
    gasUsed: string;
    gasLimit: string;
    miner: string;
    parentHash: string;
}
