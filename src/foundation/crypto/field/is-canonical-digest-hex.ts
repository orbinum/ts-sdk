import { fromHex, isHexOfLength } from '../../encoding';
import { isCanonicalDigest } from './is-canonical-digest';

/** Whether `hex` is `0x` and 48 bytes that `isCanonicalDigest` accepts. */
export function isCanonicalDigestHex(hex: unknown): hex is string {
    return typeof hex === 'string' && isHexOfLength(hex, 48) && isCanonicalDigest(fromHex(hex));
}
