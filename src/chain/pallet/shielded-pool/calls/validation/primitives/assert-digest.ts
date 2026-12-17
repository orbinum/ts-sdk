import { isCanonicalDigestHex } from '../../../../../../foundation';
import { assertHash } from './assert-hash';

/**
 * A nullifier, commitment or Merkle root as the runtime takes it: `0x` 48-byte hex, a
 * canonical digest (every little-endian u32 word below the KoalaBear prime). `n + p`
 * names the same field element as `n` but is refused on chain, after a proof was paid
 * for; a nullifier with two encodings would also be two keys for one spent note.
 */
export function assertDigest(value: string, field: string): void {
    assertHash(value, field);
    if (!isCanonicalDigestHex(value)) {
        throw new Error(`${field}: not a canonical digest`);
    }
}
