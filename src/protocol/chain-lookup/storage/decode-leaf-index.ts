import { fromHex, isHexOfLength } from '../../../foundation/encoding';

/**
 * The leaf index a `state_getStorage` answer holds (a SCALE `u32`), null for an
 * absent entry. Throws on anything else: a node answering nonsense must never read
 * as "not paid".
 */
export function decodeLeafIndex(raw: unknown): number | null {
    if (raw === null) return null;
    if (!isHexOfLength(raw, 4)) {
        throw new Error('finalized lookup: the node returned a malformed leaf index');
    }
    return new DataView(fromHex(raw).buffer).getUint32(0, true);
}
