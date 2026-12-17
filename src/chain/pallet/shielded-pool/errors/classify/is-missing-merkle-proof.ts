import { SERVER_BUSY_TEXT } from '../../../../../protocol';

/**
 * The merkle-proof RPC reporting no leaf for a commitment. A busy refusal from the same
 * RPC is load, not absence, and never matches: reading it as a ghost note would purge a
 * real one.
 */
export function isMissingMerkleProof(rawMessage: string): boolean {
    if (SERVER_BUSY_TEXT.test(rawMessage)) return false;
    return /getMerkleProofByCommitment|commitment not found|no merkle/i.test(rawMessage);
}
