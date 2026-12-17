import { assert32ByteRange } from './assert-32-byte-range';

/** A bigint as 32 big-endian bytes. Throws when it does not fit in 32 unsigned bytes. */
export function bigintTo32Be(n: bigint): Uint8Array {
    assert32ByteRange(n, 'bigintTo32Be');
    const buf = new Uint8Array(32);
    let v = n;
    for (let i = 31; i >= 0 && v > 0n; i--) {
        buf[i] = Number(v & 0xffn);
        v >>= 8n;
    }
    return buf;
}
