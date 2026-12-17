import { keccak_256 } from '@noble/hashes/sha3.js';
import { toHex } from '../../../../foundation';
import type { IsmpRequest } from '../types';
import { encodeGetRequest } from './encode-get-request';
import { encodePostRequest } from './encode-post-request';

/**
 * The commitment of a request as the chain computed it, from the variant-wrapped shape
 * `ismp_queryRequests` returns: look a request up by commitment, hash it back, and the
 * two must match. They will not if any field was reconstructed rather than read, which
 * is the check worth making before waiting on a relayer.
 */
export function requestCommitment(request: IsmpRequest): string {
    const bytes =
        'Post' in request ? encodePostRequest(request.Post) : encodeGetRequest(request.Get);
    return toHex(keccak_256(bytes));
}
