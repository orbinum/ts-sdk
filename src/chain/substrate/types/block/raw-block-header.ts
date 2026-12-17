/** A block header as `chain_getBlock` returns it; `number` is hex, e.g. `0x1a2b`. */
export interface RawBlockHeader {
    parentHash: string;
    number: string;
    stateRoot: string;
    extrinsicsRoot: string;
    digest: { logs: string[] };
}
