import { fromHex, isHexOfLength } from '../../../../foundation/encoding';

/**
 * Bytes from a decoded field (hex, bytes, or PAPI's `Binary`/`FixedSizeBinary`),
 * `length` long when given; null otherwise.
 */
export function readBytes(v: unknown, length?: number): Uint8Array | null {
    const fits = (b: Uint8Array) => (length === undefined || b.length === length ? b : null);
    if (v instanceof Uint8Array) return fits(v);
    if (typeof v === 'string') {
        if (length !== undefined) return isHexOfLength(v, length) ? fromHex(v) : null;
        return /^0x([0-9a-fA-F]{2})*$/.test(v) ? fromHex(v) : null;
    }
    const asBytes =
        (typeof v === 'object' || typeof v === 'function') && v !== null && 'asBytes' in v
            ? v.asBytes
            : undefined;
    return typeof asBytes === 'function' ? readBytes(asBytes.call(v), length) : null;
}
