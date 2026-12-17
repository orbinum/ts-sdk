/** An EVM transaction as JSON-RPC sends it, numbers as hex. */
export interface RawEvmTx {
    hash: string;
    from: string;
    to: string | null;
    value: string;
    gasPrice: string;
    gas: string;
    input: string;
    nonce: string;
    blockNumber: string;
    blockHash?: string;
}
