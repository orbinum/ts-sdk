import { BASE64_ALPHABET } from './base64-alphabet';

/**
 * Padded standard base64 over raw bytes.
 *
 * Hand-rolled because `btoa` and `Buffer` do not exist everywhere this runs: React
 * Native has no `btoa`, and the vault's envelope and note tags go through this, so a
 * missing one would be a vault that never opens. Padded, since these strings live in
 * JSON records any other base64 reader may open.
 */
export function toBase64(buf: ArrayBuffer | Uint8Array): string {
    const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    let out = '';
    for (let i = 0; i < bytes.length; i += 3) {
        const a = bytes[i]!;
        const b = bytes[i + 1];
        const c = bytes[i + 2];
        out += BASE64_ALPHABET[a >> 2];
        out += BASE64_ALPHABET[((a & 0x03) << 4) | ((b ?? 0) >> 4)];
        out += b === undefined ? '=' : BASE64_ALPHABET[((b & 0x0f) << 2) | ((c ?? 0) >> 6)];
        out += c === undefined ? '=' : BASE64_ALPHABET[c & 0x3f];
    }
    return out;
}
