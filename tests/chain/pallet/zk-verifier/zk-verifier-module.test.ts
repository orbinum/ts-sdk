import { describe, expect, it } from 'vitest';
import { CircuitId, ZkVerifierModule } from '../../../../src/chain/pallet/zk-verifier';

/**
 * `ZkVerifierModule` reads `ZkVerifier.VerificationStats`, the verdicts per (circuit,
 * statement version), as plain numbers. It has nothing else to read: the post-quantum verifier
 * keeps no keys, so there is no key registry, no proof system per key and no `zkVerifier_*`
 * RPC.
 */
describe('ZkVerifierModule', () => {
    const raw = { total_verifications: 7n, successful_verifications: 6n, failed_verifications: 1n };
    const module = new ZkVerifierModule({
        unsafe: {
            query: {
                ZkVerifier: {
                    VerificationStats: {
                        getValue: async (c: number, v: number) =>
                            c === CircuitId.Transfer && v === 2 ? raw : undefined,
                        getEntries: async () => [{ keyArgs: [CircuitId.Transfer, 2], value: raw }],
                    },
                },
            },
        },
    } as never);

    it('reads a statement’s verification counts as numbers', async () => {
        expect(await module.verificationStats(CircuitId.Transfer, 2)).toEqual({
            total: 7,
            successful: 6,
            failed: 1,
        });
        expect(await module.verificationStats(9, 9)).toBeNull();
        expect(await module.allVerificationStats()).toEqual([
            { circuitId: 1, version: 2, stats: { total: 7, successful: 6, failed: 1 } },
        ]);
    });

    it('offers no key reads', () => {
        const methods = Object.getOwnPropertyNames(ZkVerifierModule.prototype);
        expect(methods.sort()).toEqual([
            'allVerificationStats',
            'constructor',
            'verificationStats',
        ]);
    });
});
