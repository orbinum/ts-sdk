import { describe, it, expect } from 'vitest';
import { CircuitId } from '../../../../src/chain/pallet/zk-verifier';

/**
 * Anti-drift guard: the SDK's CircuitId constants MUST match the node's `CircuitId`
 * (node/frame/zk-verifier/src/types/circuit_id.rs): TRANSFER=1, UNSHIELD=2. A shield takes no
 * proof, so the BN254 pool's SHIELD (3) is gone, and a wrong id reads another statement's
 * verdicts.
 */
describe('CircuitId (SDK ↔ node)', () => {
    it('matches the node circuit ids exactly', () => {
        expect(CircuitId).toEqual({ Transfer: 1, Unshield: 2 });
    });

    it('does not expose a retired circuit', () => {
        for (const retired of [3, 5, 6]) expect(Object.values(CircuitId)).not.toContain(retired);
    });
});
