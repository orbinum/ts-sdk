/** An EVM receipt as JSON-RPC sends it, numbers as hex. */
export interface RawEvmReceipt {
    status: string;
    gasUsed: string;
    contractAddress?: string | null;
}
