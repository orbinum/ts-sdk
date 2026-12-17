import { describe, it, expect } from 'vitest';
import {
    boundActionArg,
    decodeBoundAction,
    encodeBoundAction,
    type BoundAction,
} from '../../../src/protocol';
import { toHex } from '../../../src/foundation';

/** Tests for encodeBoundAction, bound action checks and decodeBoundAction. */
const key = (b: number) => new Uint8Array(48).fill(b);
const enter = (minShares = 7n): Extract<BoundAction, { type: 'PrivateStaking' }> => ({
    type: 'PrivateStaking',
    value: { type: 'Enter', value: { poolId: 3, hidden: key(1), minShares } },
});
const stakingArg = (action: BoundAction) =>
    boundActionArg(action) as Extract<
        ReturnType<typeof boundActionArg>,
        { type: 'PrivateStaking' }
    >;

describe('encodeBoundAction', () => {
    it('encodes as the runtime does: pool, hidden owner, min_shares', () => {
        expect(toHex(encodeBoundAction(enter()))).toBe(
            '0x0000' + '03000000' + '01'.repeat(48) + '07000000000000000000000000000000'
        );
    });

    it('tags an exit as variant 1 and carries min_value', () => {
        const exit: BoundAction = {
            type: 'PrivateStaking',
            value: {
                type: 'Exit',
                value: { poolId: 1, hidden: key(1), minValue: 1n },
            },
        };
        const bytes = encodeBoundAction(exit);
        expect(Array.from(bytes.slice(0, 6))).toEqual([0, 1, 1, 0, 0, 0]);
        expect(bytes[bytes.length - 16]).toBe(1);
        expect(bytes.length).toBe(2 + 4 + 48 + 16);
    });
});

describe('bound action checks', () => {
    const withKey = (hidden: Uint8Array): BoundAction => ({
        type: 'PrivateStaking',
        value: { type: 'Enter', value: { poolId: 3, hidden, minShares: 0n } },
    });

    it('refuses what the runtime would, before any proof', () => {
        expect(() => encodeBoundAction(withKey(new Uint8Array(31).fill(1)))).toThrow(/48 bytes/);
        expect(() => encodeBoundAction(withKey(new Uint8Array(48)))).toThrow(/canonical digest/);
        expect(() => encodeBoundAction(withKey(new Uint8Array(48).fill(0x7f)))).toThrow(
            /canonical digest/
        );
        expect(() => encodeBoundAction(enter(-1n))).toThrow(/uint128/);
        expect(() => encodeBoundAction(enter(1n << 128n))).toThrow(/uint128/);
    });
});

describe('decodeBoundAction', () => {
    it('reads back what the call argument carries, as PAPI or as JSON', () => {
        const action = enter(9n);
        expect(decodeBoundAction(boundActionArg(action))).toEqual(action);
        const json = JSON.parse(
            JSON.stringify(boundActionArg(action), (_k, v) => (typeof v === 'bigint' ? `${v}` : v))
        );
        expect(decodeBoundAction(json)).toEqual(action);
        const papi = stakingArg(action);
        const fixed = { asBytes: () => action.value.value.hidden };
        expect(
            decodeBoundAction({
                ...papi,
                value: { ...papi.value, value: { ...papi.value.value, hidden: fixed } },
            })
        ).toEqual(action);
    });

    it('is null for anything that is not a valid action', () => {
        const papi = stakingArg(enter());
        const body = papi.value.value;
        for (const bad of [
            null,
            { type: 'Other', value: papi.value },
            { ...papi, value: { type: 'Stake', value: body } },
            { ...papi, value: { ...papi.value, value: { ...body, hidden: '0x00' } } },
            { ...papi, value: { ...papi.value, value: { ...body, min_shares: '-1' } } },
            { ...papi, value: { ...papi.value, value: { ...body, min_shares: '9'.repeat(40) } } },
        ]) {
            expect(decodeBoundAction(bad)).toBeNull();
        }
    });

    it('reads a pool id only from a whole number or decimal text, never coerced junk', () => {
        const papi = stakingArg(enter());
        const body = papi.value.value;
        const withPool = (pool_id: unknown) => ({
            ...papi,
            value: { ...papi.value, value: { ...body, pool_id } },
        });
        for (const junk of ['', ' 3 ', '0x3', true, [3], null, undefined, 3.5, '3e0']) {
            expect(decodeBoundAction(withPool(junk)), String(junk)).toBeNull();
        }
        expect(decodeBoundAction(withPool('3'))).toEqual(enter());
        expect(decodeBoundAction(withPool(3n))).toEqual(enter());
    });
});
