/** An ERC-20 `Transfer` log: sender and recipient from `topics[1]` and `topics[2]`, and the raw `data` as the `0x` hex amount. */
export interface TokenTransfer {
    transactionHash: string;
    blockNumber: number;
    from: string;
    to: string;
    value: string;
    logIndex: number;
}
