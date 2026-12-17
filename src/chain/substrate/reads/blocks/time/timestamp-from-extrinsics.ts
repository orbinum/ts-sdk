import { fromHex } from '../../../../../foundation';

const TIMESTAMP_PALLET = 0x01;

const decodeCompact = (bytes: Uint8Array, offset: number): number | null => {
    const first = bytes[offset];
    if (first === undefined) return null;
    const mode = first & 0b11;
    if (mode === 0) return first >>> 2;
    if (mode === 1) {
        const b1 = bytes[offset + 1];
        return b1 === undefined ? null : ((first >>> 2) | (b1 << 6)) >>> 0;
    }
    const width = mode === 2 ? 4 : (first >>> 2) + 5;
    if (offset + width > bytes.length) return null;
    let value = 0n;
    const start = mode === 2 ? offset : offset + 1;
    const end = mode === 2 ? offset + 4 : offset + width;
    for (let i = end - 1; i >= start; i--) value = (value << 8n) | BigInt(bytes[i] as number);
    if (mode === 2) value >>= 2n;
    return value > BigInt(Number.MAX_SAFE_INTEGER) ? null : Number(value);
};

/**
 * The block time read out of the `timestamp.set` call, or null: the fallback when the
 * `Timestamp.Now` storage read is unavailable. An unsigned extrinsic is
 * `Compact(len) ‖ version ‖ pallet ‖ call ‖ args`, so for this one (under 64 bytes, a
 * 1-byte compact prefix) the pallet index sits at b[2] and the call at b[3], and the
 * argument is a COMPACT u64, decoded properly since reading it as a raw word yields a
 * plausible wrong number. A heuristic on raw bytes, tied to `pallet_timestamp`'s index
 * in `construct_runtime!` (0x01): a runtime that reorders its pallets degrades it to no
 * timestamp, never a wrong one.
 */
export function timestampFromExtrinsics(extrinsics: string[]): number | null {
    for (const hex of extrinsics) {
        try {
            const b = fromHex(hex as `0x${string}`);
            if (b.length < 5 || b[2] !== TIMESTAMP_PALLET || b[3] !== 0x00) continue;
            const ts = decodeCompact(b, 4);
            if (ts !== null) return ts > 0 ? ts : null;
        } catch {
            continue;
        }
    }
    return null;
}
