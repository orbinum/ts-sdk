import { describe, it, expect } from 'vitest';
import { signAndSubmitTx, toTxResult } from '../../../src/chain/tx';
import type { UnsafeTx } from '../../../src/chain/tx';
import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';

/** Tests for toTxResult, signAndSubmitTx with a shielded-pool spend and fee and signed hash. */
const finalized = (ok: boolean, dispatchError?: unknown) =>
    ({ txHash: '0x01', block: { hash: '0x02', number: 7 }, ok, dispatchError }) as never;

describe('toTxResult', () => {
    it('names both the pallet and the error of a failed call', () => {
        const r = toTxResult(
            finalized(false, {
                type: 'Module',
                value: { type: 'ShieldedPool', value: { type: 'ProofVerificationFailed' } },
            })
        );
        expect(r.ok).toBe(false);
        expect((r as { error?: string }).error).toBe(
            'Module(ShieldedPool.ProofVerificationFailed)'
        );
    });

    it('keeps the pallet alone when the error carries no name', () => {
        const r = toTxResult(finalized(false, { type: 'Module', value: { type: 'ShieldedPool' } }));
        expect((r as { error?: string }).error).toBe('Module(ShieldedPool)');
    });

    it('has no error on success', () => {
        expect(toTxResult(finalized(true))).not.toHaveProperty('error');
    });
});

describe('signAndSubmitTx with a shielded-pool spend', () => {
    it('rejects before anything is signed', async () => {
        let signed = false;
        const tx = {
            decodedCall: { type: 'ShieldedPool', value: { type: 'private_transfer', value: {} } },
            createAndSubmit: () => {
                signed = true;
                return Promise.reject(new Error('unreachable'));
            },
        } as unknown as UnsafeTx;
        await expect(
            signAndSubmitTx(tx, {} as SubstrateSigner, `0x${'11'.repeat(32)}`)
        ).rejects.toThrow(/unsigned/);
        expect(signed).toBe(false);
    });
});

describe('fee and signed hash', () => {
    const feeEvent = {
        type: 'TransactionPayment',
        value: { type: 'TransactionFeePaid', value: { who: 'x', actual_fee: 1234n, tip: 0n } },
    };

    it('toTxResult carries the fee the inclusion charged, when there is one', () => {
        const paid = {
            txHash: '0x01',
            block: { hash: '0x02', number: 7 },
            ok: true,
            events: [feeEvent],
        };
        expect(toTxResult(paid as never).fee).toBe('1234');
        expect(toTxResult(finalized(true))).not.toHaveProperty('fee');
    });

    it('toTxResult carries the leaves a landed transaction inserted, from its own events', () => {
        const commitment = `0x${'ab'.repeat(48)}`;
        const binary = (hex: string) => ({ asHex: () => hex, asBytes: () => new Uint8Array() });
        const shielded = {
            type: 'ShieldedPool',
            value: {
                type: 'Shielded',
                value: {
                    depositor: '5Grw',
                    amount: 1000n,
                    commitment: binary(commitment.toUpperCase().replace('0X', '0x')),
                    encrypted_memo: binary('0x00'),
                    leaf_index: 7,
                },
            },
        };
        const landed = {
            txHash: '0x01',
            block: { hash: '0x02', number: 7, index: 1 },
            ok: true,
            events: [
                { ...shielded, phase: { type: 'ApplyExtrinsic', value: 1 }, event: shielded },
                feeEvent,
            ],
        };
        expect(toTxResult(landed as never).leaves).toEqual([{ commitment, leafIndex: 7 }]);
        expect(toTxResult({ ...landed, events: [feeEvent] } as never)).not.toHaveProperty('leaves');
        expect(
            toTxResult({ ...landed, ok: false, dispatchError: { type: 'Other' } } as never)
        ).not.toHaveProperty('leaves');
    });

    it('onSigned hears the hash before the tx is broadcast', async () => {
        const seen: string[] = [];
        const tx = {
            decodedCall: { type: 'Balances', value: { type: 'transfer_keep_alive', value: {} } },
            createSubmitAndWatch: () => ({
                subscribe(o: { next(e: unknown): void }) {
                    o.next({ type: 'signed', txHash: '0xaa' });
                    o.next({ type: 'broadcasted' });
                    o.next({
                        type: 'finalized',
                        txHash: '0xaa',
                        block: { hash: '0x02', number: 1 },
                        ok: true,
                        events: [feeEvent],
                    });
                },
            }),
        } as unknown as UnsafeTx;
        const result = await signAndSubmitTx(tx, {} as SubstrateSigner, `0x${'11'.repeat(32)}`, {
            onSigned: (h) => seen.push(`signed ${h}`),
            onBroadcast: () => seen.push('broadcast'),
        });
        expect(seen).toEqual(['signed 0xaa', 'broadcast']);
        expect(result.fee).toBe('1234');
    });
});
