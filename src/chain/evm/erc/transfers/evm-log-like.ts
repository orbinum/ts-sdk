/** A log as a receipt (or the `evm.Log` event) carries it. */
export interface EvmLogLike {
    address: string;
    topics: readonly string[];
    data: string;
}
