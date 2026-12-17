import { assertHiddenOwner } from '../../fields';
import type { PrivateCallRequest } from '../types';
import { assertCallDigest } from './assert-call-digest';
import { assertPrivateCallTerms } from './assert-private-call-terms';

/**
 * `assertPrivateCallTerms`, the call digest, and the minted note's hidden owner. Whether
 * the digest is the spending key's, the spend's proof shows on chain.
 */
export function assertPrivateCallRequest(
    request: PrivateCallRequest,
    where: string,
    amount?: bigint
): void {
    assertPrivateCallTerms(request, where, amount);
    assertCallDigest(request.call, `${where}.call`);
    assertHiddenOwner(request.hidden, `${where}.hidden`);
}
