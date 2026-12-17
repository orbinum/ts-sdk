import { DIGEST_BYTES } from '../../../foundation/crypto';
import { isServerBusyError } from '../../node-errors';

const MISSING = new RegExp(
    `commitment (0x[0-9a-f]{${2 * DIGEST_BYTES}} )?not found|no merkle proof|no merkle leaf`,
    'i'
);

/**
 * Whether a lookup error says "no such commitment", as the node's privacy RPC words it
 * (`commitment 0x… not found in the Merkle tree`, the commitment as 48 bytes of hex). Only that
 * wording counts: a busy node, a missing method or a dropped connection could not answer, which
 * never proves an order unpaid.
 */
export function isMissingCommitment(error: unknown): boolean {
    if (isServerBusyError(error)) return false;
    const message = error instanceof Error ? error.message : String(error);
    if (/method not found|unknown method|not connected|timeout/i.test(message)) return false;
    return MISSING.test(message);
}
