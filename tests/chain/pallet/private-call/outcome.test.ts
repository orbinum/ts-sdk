import { describe, it, expect } from 'vitest';
import { privateCallOutcome } from '../../../../src/chain/pallet/private-call/index';

/** Tests for privateCallOutcome. */
describe('privateCallOutcome', () => {
    const executed = (data: unknown) => ({
        phase: { applyExtrinsic: 1 },
        event: { section: 'privateCall', method: 'Executed', data },
    });
    const C = '0x' + 'AB'.repeat(48);
    const A = '0x' + 'CD'.repeat(20);

    it('reads the outcome by field name or by position', () => {
        expect(
            privateCallOutcome(
                [
                    executed({
                        account: A,
                        success: true,
                        gas_used: 21_000,
                        value: '5',
                        commitment: C,
                    }),
                ] as never,
                A
            )
        ).toEqual({
            account: A.toLowerCase(),
            success: true,
            gasUsed: 21_000n,
            value: 5n,
            commitment: C.toLowerCase(),
        });
        expect(privateCallOutcome([executed([A, false, 9n, 7n, null])] as never, A)).toEqual({
            account: A.toLowerCase(),
            success: false,
            gasUsed: 9n,
            value: 7n,
            commitment: null,
        });
    });

    it('is null without an Executed, or for a malformed one', () => {
        expect(privateCallOutcome([], A)).toBeNull();
        expect(
            privateCallOutcome(
                [executed({ account: A, success: 'yes', gas_used: 1, value: 1 })] as never,
                A
            )
        ).toBeNull();
        expect(
            privateCallOutcome(
                [
                    executed({
                        account: A,
                        success: true,
                        gas_used: 1,
                        value: 1,
                        commitment: '0x12',
                    }),
                ] as never,
                A
            )
        ).toBeNull();
        expect(
            privateCallOutcome(
                [executed({ account: '0x12', success: true, gas_used: 1, value: 1 })] as never,
                A
            )
        ).toBeNull();
        expect(privateCallOutcome([executed([A, true, 1n, 1n, null])] as never, '0x12')).toBeNull();
    });

    it("reads only the caller's account among the block's private calls", () => {
        const B = '0x' + 'EF'.repeat(20);
        const events = [executed([B, false, 3n, 4n, null]), executed([A, true, 1n, 2n, C])];
        expect(privateCallOutcome(events as never, A)?.value).toBe(2n);
        expect(privateCallOutcome(events as never, B)?.success).toBe(false);
        expect(privateCallOutcome(events as never, '0x' + '11'.repeat(20))).toBeNull();
    });

    it('tells apart two calls from one account in one block by their extrinsic', () => {
        const at = (index: number, data: unknown) => ({
            phase: { isApplyExtrinsic: true, asApplyExtrinsic: { toNumber: () => index } },
            event: { section: 'privateCall', method: 'Executed', data },
        });
        const events = [at(2, [A, false, 3n, 0n, null]), at(5, [A, true, 1n, 2n, C])];
        expect(privateCallOutcome(events as never, A)?.success).toBe(false);
        expect(privateCallOutcome(events as never, A, 5)?.value).toBe(2n);
        expect(privateCallOutcome(events as never, A, 2)?.success).toBe(false);
        expect(privateCallOutcome(events as never, A, 7)).toBeNull();
        expect(privateCallOutcome(events as never, A, -1)).toBeNull();
    });
});
