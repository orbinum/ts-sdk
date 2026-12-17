import { describe, expect, it } from 'vitest';
import { mapExtrinsicArgs, mapEventData } from '../../../src/chain/substrate';

/**
 * Field naming for the pallets beyond the shielded pool: every call of System, Sudo,
 * GRANDPA, EVM and Ethereum read from positional args, snake_case and camelCase alike,
 * an unknown call left as given, and the Sudo, GRANDPA and transaction-payment events.
 */
const positional = (n: number) =>
    Object.fromEntries(Array.from({ length: n }, (_, i) => [`arg${i}`, `v${i}`]));

describe('System calls', () => {
    it('names each call’s fields', () => {
        const a = positional(2);
        expect(mapExtrinsicArgs('System', 'remark', a)).toEqual({ remark: 'v0' });
        expect(mapExtrinsicArgs('system', 'remark_with_event', a)).toEqual({ remark: 'v0' });
        expect(mapExtrinsicArgs('system', 'set_heap_pages', a)).toEqual({ pages: 'v0' });
        expect(mapExtrinsicArgs('system', 'set_code', a)).toEqual({ code: 'v0' });
        expect(mapExtrinsicArgs('system', 'set_code_without_checks', a)).toEqual({ code: 'v0' });
        expect(mapExtrinsicArgs('system', 'set_storage', a)).toEqual({ items: 'v0' });
        expect(mapExtrinsicArgs('system', 'kill_storage', a)).toEqual({ keys: 'v0' });
        expect(mapExtrinsicArgs('system', 'kill_prefix', a)).toEqual({
            prefix: 'v0',
            subkeys: 'v1',
        });
        expect(mapExtrinsicArgs('system', 'authorize_upgrade', a)).toEqual({ code_hash: 'v0' });
        expect(
            mapExtrinsicArgs('system', 'authorizeUpgradeWithoutChecks', { codeHash: '0x1' })
        ).toEqual({
            code_hash: '0x1',
        });
        expect(mapExtrinsicArgs('system', 'apply_authorized_upgrade', a)).toEqual({ code: 'v0' });
        expect(mapExtrinsicArgs('system', 'unknown', a)).toBe(a);
    });
});

describe('Sudo and GRANDPA calls', () => {
    it('names each call’s fields', () => {
        const a = positional(2);
        expect(mapExtrinsicArgs('sudo', 'sudo', a)).toEqual({ call: 'v0' });
        expect(mapExtrinsicArgs('sudo', 'sudo_unchecked_weight', a)).toEqual({
            call: 'v0',
            weight: 'v1',
        });
        expect(mapExtrinsicArgs('sudo', 'set_key', a)).toEqual({ new: 'v0' });
        expect(mapExtrinsicArgs('sudo', 'sudo_as', a)).toEqual({ who: 'v0', call: 'v1' });
        expect(mapExtrinsicArgs('sudo', 'remove_key', a)).toBe(a);
        expect(mapExtrinsicArgs('grandpa', 'report_equivocation', a)).toEqual({
            equivocation_proof: 'v0',
            key_owner_proof: 'v1',
        });
        expect(mapExtrinsicArgs('grandpa', 'report_equivocation_unsigned', a)).toEqual({
            equivocation_proof: 'v0',
            key_owner_proof: 'v1',
        });
        expect(mapExtrinsicArgs('grandpa', 'note_stalled', a)).toEqual({
            delay: 'v0',
            best_finalized_block_number: 'v1',
        });
        expect(mapExtrinsicArgs('grandpa', 'other', a)).toBe(a);
    });
});

describe('EVM and Ethereum calls', () => {
    it('names each call’s fields, gas and access lists included', () => {
        const a = positional(10);
        expect(mapExtrinsicArgs('evm', 'withdraw', a)).toEqual({ address: 'v0', value: 'v1' });
        expect(mapExtrinsicArgs('evm', 'call', a)).toEqual({
            source: 'v0',
            target: 'v1',
            input: 'v2',
            value: 'v3',
            gas_limit: 'v4',
            max_fee_per_gas: 'v5',
            max_priority_fee_per_gas: 'v6',
            nonce: 'v7',
            access_list: 'v8',
            authorization_list: 'v9',
        });
        expect(mapExtrinsicArgs('evm', 'create', a)).toMatchObject({
            source: 'v0',
            init: 'v1',
            value: 'v2',
            gas_limit: 'v3',
            authorization_list: 'v8',
        });
        expect(mapExtrinsicArgs('evm', 'create2', a)).toMatchObject({
            salt: 'v2',
            value: 'v3',
            gas_limit: 'v4',
            authorization_list: 'v9',
        });
        expect(mapExtrinsicArgs('ethereum', 'transact', a)).toEqual({ transaction: 'v0' });
        expect(mapExtrinsicArgs('ethereum', 'other', a)).toBe(a);
        expect(mapExtrinsicArgs('evm', 'other', a)).toBe(a);
    });

    it('leaves args of an unknown pallet, and empty args, as given', () => {
        const a = positional(1);
        expect(mapExtrinsicArgs('unknownPallet', 'call', a)).toBe(a);
        const empty = {};
        expect(mapExtrinsicArgs('system', 'remark', empty)).toBe(empty);
    });
});

describe('operational events', () => {
    it('names Sudo, GRANDPA and transaction-payment event fields', () => {
        expect(mapEventData('Sudid', { arg0: 'ok' })).toEqual({ sudo_result: 'ok' });
        expect(mapEventData('SudoAsDone', { sudo_result: 'ok' })).toEqual({ sudo_result: 'ok' });
        expect(mapEventData('KeyChanged', { 0: 'a', 1: 'b' })).toEqual({ old: 'a', new: 'b' });
        expect(mapEventData('NewAuthorities', { authority_set: [] })).toEqual({
            authority_set: [],
        });
        expect(mapEventData('TransactionFeePaid', { arg0: 'w', arg1: 5n, arg2: 0n })).toEqual({
            who: 'w',
            actual_fee: 5n,
            tip: 0n,
        });
    });
});
