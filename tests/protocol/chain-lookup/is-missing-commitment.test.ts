import { describe, expect, it } from 'vitest';
import { isMissingCommitment } from '../../../src/protocol/chain-lookup';

/**
 * Only the node saying a commitment is not in the tree means "not paid": an outage, a
 * busy queue or a missing method must stay an error the host retries, never a refusal.
 */
describe('isMissingCommitment', () => {
    it('only the node saying the commitment is not there counts', () => {
        expect(isMissingCommitment(new Error('RPC error: commitment not found'))).toBe(true);
        expect(isMissingCommitment(new Error('no merkle proof for commitment'))).toBe(true);
        const node = `Invalid params: commitment 0x${'d3'.repeat(48)} not found in the Merkle tree`;
        expect(isMissingCommitment(new Error(node))).toBe(true);
        for (const message of [
            'Method not found: privacy_getMerkleProofByCommitment',
            'WebSocket is not connected',
            'merkle proof queue is full',
            'Request timeout',
            'Internal error',
        ]) {
            expect(isMissingCommitment(new Error(message)), message).toBe(false);
        }
    });
});
