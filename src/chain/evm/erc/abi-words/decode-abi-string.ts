/**
 * An ABI-encoded `string` return value, read at the offset its head word gives; empty
 * on malformed data, invalid UTF-8 or more than `maxBytes` (`MAX_BYTES` by default, a
 * token's name or symbol). A caller that reads a longer string, such as a token URI that
 * is a `data:` URI, passes its own bound. Control and format characters (bidi overrides,
 * zero-width marks) are removed, since the text comes from any contract and is shown to
 * people.
 */
const HEX = /^[0-9a-f]*$/i;
const MAX_BYTES = 1024;
const HIDDEN = /[\p{Cc}\p{Cf}]/gu;

export function decodeAbiString(hex: string | null | undefined, maxBytes = MAX_BYTES): string {
    if (!Number.isSafeInteger(maxBytes) || maxBytes < 1) {
        throw new RangeError(
            `decodeAbiString: maxBytes must be a positive integer, got ${maxBytes}`
        );
    }
    if (typeof hex !== 'string') return '';
    const data = hex.startsWith('0x') ? hex.slice(2) : hex;
    if (data.length < 128 || data.length % 2 !== 0 || !HEX.test(data)) return '';
    const offset = BigInt(`0x${data.slice(0, 64)}`);
    if (offset % 32n !== 0n || offset * 2n + 64n > BigInt(data.length)) return '';
    const at = Number(offset) * 2;
    const length = BigInt(`0x${data.slice(at, at + 64)}`);
    if (length === 0n || length > BigInt(maxBytes)) return '';
    const body = data.slice(at + 64, at + 64 + Number(length) * 2);
    if (body.length !== Number(length) * 2) return '';
    const bytes = Uint8Array.from(body.match(/../g)!, (b) => parseInt(b, 16));
    try {
        return new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(HIDDEN, '');
    } catch {
        return '';
    }
}
