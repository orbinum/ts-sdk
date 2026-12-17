import { decodeUint } from './decode-uint';

/**
 * The dynamic `bytes` whose offset sits in the head slot at `slot`: its length word at
 * that offset, then its content. Null when the offset, the length or the content runs
 * past `data`: calldata from the chain may be truncated or hand-crafted.
 */
export function decodeBytes(data: Uint8Array, slot: number): Uint8Array | null {
    if (slot + 32 > data.length) return null;
    const offset = decodeUint(data, slot);
    if (offset + 32n > BigInt(data.length)) return null;
    const length = decodeUint(data, Number(offset));
    const start = Number(offset) + 32;
    if (BigInt(start) + length > BigInt(data.length)) return null;
    return data.slice(start, start + Number(length));
}
