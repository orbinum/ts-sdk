import type { RawBlockHeader } from './raw-block-header';

/**
 * A block with its time and author, as `SubstrateClient.getBlock()` returns it.
 * `timestampMs` is Unix milliseconds from `Timestamp.Now` (falling back to the
 * `timestamp.set` argument), or null; `author` is the SS58 session validator its Aura
 * slot points to, or null.
 */
export interface BlockInfo {
    header: RawBlockHeader;
    extrinsics: string[];
    timestampMs: number | null;
    author: string | null;
}
