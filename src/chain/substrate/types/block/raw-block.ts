import type { RawBlockHeader } from './raw-block-header';

/** A block as `chain_getBlock` returns it, extrinsics SCALE-encoded as `0x` hex. */
export interface RawBlock {
    header: RawBlockHeader;
    extrinsics: string[];
}
