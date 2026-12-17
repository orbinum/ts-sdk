import { BASE64_ALPHABET } from './base64-alphabet';

/**
 * Standard base64 back to bytes. Whitespace is skipped, since base64 in transit is
 * often wrapped; any other character outside the alphabet throws, because decoding it
 * into silent garbage would surface far from the cause. Only the canonical spelling
 * decodes: padding (if any) only at the end and to a multiple of four, no dangling
 * single character, and zero unused bits, so one byte string has one encoding.
 */
export function fromBase64(b64: string): Uint8Array {
    const lookup = new Map([...BASE64_ALPHABET].map((ch, i) => [ch, i] as const));
    const text = b64.replace(/\s+/g, '');
    const padStart = text.indexOf('=');
    const data = padStart === -1 ? text : text.slice(0, padStart);
    if (padStart !== -1 && (!/^={1,2}$/.test(text.slice(padStart)) || text.length % 4 !== 0)) {
        throw new Error('Invalid base64 padding');
    }
    if (data.length % 4 === 1) throw new Error('Invalid base64 length');
    const bytes: number[] = [];
    let buffer = 0;
    let bits = 0;
    for (const ch of data) {
        const value = lookup.get(ch);
        if (value === undefined) throw new Error(`Invalid base64 character: ${ch}`);
        buffer = ((buffer << 6) | value) & 0xfff;
        bits += 6;
        if (bits >= 8) {
            bits -= 8;
            bytes.push((buffer >> bits) & 0xff);
        }
    }
    if ((buffer & ((1 << bits) - 1)) !== 0) throw new Error('Invalid base64: non-zero unused bits');
    return new Uint8Array(bytes);
}
