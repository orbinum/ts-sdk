import type { RawEvmTx } from './raw-evm-tx';

/** An EVM block as JSON-RPC sends it, numbers as hex, transactions as hashes or objects. */
export interface RawEvmBlock {
    hash: string;
    parentHash: string;
    number: string;
    timestamp: string;
    miner: string;
    transactions: (string | RawEvmTx)[];
    gasUsed: string;
    gasLimit: string;
}
