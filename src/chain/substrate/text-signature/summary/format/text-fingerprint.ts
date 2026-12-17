import { toHex } from '../../../../../foundation';

/**
 * A value's first and last eight bytes around an ellipsis
 * (`0x1c1c1c1c1c1c1c1c…1c1c1c1c1c1c1c1c`), as the signed text shows a 48-byte note owner.
 */
export function textFingerprint(bytes: Uint8Array): string {
    return `${toHex(bytes.slice(0, 8))}…${toHex(bytes.slice(bytes.length - 8)).slice(2)}`;
}
