import { describe, it, expect } from 'vitest';
import { mapExtrinsicArgs, mapEventData } from '../../../src/index';

/** Build args with semantic keys. */
const named = (obj: Record<string, unknown>) => obj;

const positional = (...values: unknown[]) =>
    Object.fromEntries(values.map((v, i) => [`arg${i}`, v]));

describe('mapExtrinsicArgs — passthrough', () => {
    it('returns empty object unchanged', () => {
        expect(mapExtrinsicArgs('system', 'remark', {})).toEqual({});
    });

    it('returns original args for unknown section', () => {
        const raw = { arg0: 'foo', arg1: 42 };
        expect(mapExtrinsicArgs('unknownPallet', 'unknownMethod', raw)).toEqual(raw);
    });

    it('returns original args for unknown method within known section', () => {
        const raw = named({ arg0: 'x' });
        expect(mapExtrinsicArgs('balances', 'unknownMethod', raw)).toEqual(raw);
    });
});

describe('mapExtrinsicArgs — system', () => {
    it('maps remark (semantic key)', () => {
        const result = mapExtrinsicArgs('system', 'remark', named({ remark: '0xdeadbeef' }));
        expect(result).toEqual({ remark: '0xdeadbeef' });
    });

    it('maps remark (positional key)', () => {
        const result = mapExtrinsicArgs('system', 'remark', positional('0xdeadbeef'));
        expect(result).toEqual({ remark: '0xdeadbeef' });
    });

    it('maps remark_with_event normalising underscores', () => {
        const result = mapExtrinsicArgs('system', 'remark_with_event', positional('0xaabb'));
        expect(result).toEqual({ remark: '0xaabb' });
    });

    it('maps killPrefix with two args', () => {
        const result = mapExtrinsicArgs('system', 'kill_prefix', positional('0xpfx', 5));
        expect(result).toEqual({ prefix: '0xpfx', subkeys: 5 });
    });
});

describe('mapExtrinsicArgs — timestamp', () => {
    it('maps set (semantic key)', () => {
        const result = mapExtrinsicArgs('timestamp', 'set', named({ now: 1711234567000 }));
        expect(result).toEqual({ now: 1711234567000 });
    });

    it('maps set (positional key)', () => {
        const result = mapExtrinsicArgs('timestamp', 'set', positional(1711234567000));
        expect(result).toEqual({ now: 1711234567000 });
    });
});

describe('mapExtrinsicArgs — balances', () => {
    it('maps transfer_keep_alive with dest/value', () => {
        const result = mapExtrinsicArgs(
            'balances',
            'transfer_keep_alive',
            named({ dest: '0xAlice', value: '1000000000000000000' })
        );
        expect(result['recipient']).toBe('0xAlice');
        expect(result['amount']).toBe('1000000000000000000');
    });

    it('maps transfer_keep_alive with positional keys', () => {
        const result = mapExtrinsicArgs(
            'balances',
            'transfer_keep_alive',
            positional('0xBob', '500000000000000000')
        );
        expect(result['recipient']).toBe('0xBob');
        expect(result['amount']).toBe('500000000000000000');
    });

    it('maps force_transfer with three positional args', () => {
        const result = mapExtrinsicArgs(
            'balances',
            'force_transfer',
            positional('0xSource', '0xDest', '100')
        );
        expect(result).toEqual({ source: '0xSource', dest: '0xDest', value: '100' });
    });

    it('maps burn with keep_alive flag', () => {
        const result = mapExtrinsicArgs('balances', 'burn', positional('999', true));
        expect(result).toEqual({ value: '999', keep_alive: true });
    });
});

describe('mapExtrinsicArgs — shieldedPool', () => {
    it('maps shield with semantic keys', () => {
        const result = mapExtrinsicArgs(
            'shieldedPool',
            'shield',
            named({
                asset_id: 0,
                amount: '1000000000000000000',
                hidden_owner: '0x' + '11'.repeat(32),
                encrypted_memo: '0xmemo',
            })
        );
        expect(result['asset_id']).toBe(0);
        expect(result['amount']).toBe('1000000000000000000');
        expect(result['hidden_owner']).toBe('0x' + '11'.repeat(32));
    });

    it('maps shield with positional keys: asset, amount, hidden owner, memo', () => {
        const result = mapExtrinsicArgs(
            'shieldedPool',
            'shield',
            positional(1, '5000', '0xhidden', '0xmemo')
        );
        expect(result).toEqual({
            asset_id: 1,
            amount: '5000',
            hidden_owner: '0xhidden',
            encrypted_memo: '0xmemo',
        });
    });

    it('maps private_transfer with positional keys', () => {
        const result = mapExtrinsicArgs(
            'shieldedPool',
            'private_transfer',
            positional('0xproof', ['0xr0', '0xr1'], ['0xnull'], ['0xcommit'], ['0xmemo'])
        );
        expect(result['proof']).toBe('0xproof');
        expect(result['nullifiers']).toEqual(['0xnull']);
        expect(result['commitments']).toEqual(['0xcommit']);
    });

    it('maps private_transfer with one root per input', () => {
        const positionalResult = mapExtrinsicArgs(
            'shieldedPool',
            'private_transfer',
            positional('0xp', ['0xr0', '0xr1'], [], [], [], 0, '10', 3)
        );
        expect(positionalResult['merkle_roots']).toEqual(['0xr0', '0xr1']);
        expect(positionalResult).not.toHaveProperty('merkle_root');

        const named = mapExtrinsicArgs('shieldedPool', 'private_transfer', {
            proof: '0xp',
            merkle_roots: ['0xr0', '0xr1'],
        });
        expect(named['merkle_roots']).toEqual(['0xr0', '0xr1']);
    });

    it('maps private_transfer asset, fee, statement version and work', () => {
        const result = mapExtrinsicArgs(
            'shieldedPool',
            'private_transfer',
            positional('0xp', ['0xr', '0xr'], [], [], [], 0, '10', 3, '77')
        );
        expect(result).toMatchObject({ asset_id: 0, fee: '10', statement_version: 3, work: '77' });
    });

    it('maps unshield with positional keys, fee, statement version and work included', () => {
        const result = mapExtrinsicArgs(
            'shieldedPool',
            'unshield',
            positional(
                '0xproof',
                '0xroot',
                '0xnull',
                0,
                '999',
                '0xrec',
                '10',
                '0xchg',
                '0x',
                3,
                '5'
            )
        );
        expect(result).toEqual({
            proof: '0xproof',
            merkle_root: '0xroot',
            nullifier: '0xnull',
            asset_id: 0,
            amount: '999',
            recipient: '0xrec',
            fee: '10',
            change_commitment: '0xchg',
            change_encrypted_memo: '0x',
            statement_version: 3,
            work: '5',
        });
    });

    it('maps bound_spend with its action and no recipient', () => {
        const action = { PrivateStaking: { Enter: { pool_id: 3 } } };
        const result = mapExtrinsicArgs(
            'shieldedPool',
            'bound_spend',
            positional('0xproof', '0xroot', '0xnull', 0, '999', '10', '0xchg', '0x', 3, action, '9')
        );
        expect(result).toMatchObject({
            amount: '999',
            fee: '10',
            statement_version: 3,
            action,
            work: '9',
        });
        expect(result).not.toHaveProperty('recipient');
    });

    it('maps claim_fees', () => {
        expect(mapExtrinsicArgs('shieldedPool', 'claim_fees', positional(0, '4000'))).toEqual({
            asset_id: 0,
            amount: '4000',
        });
        expect(
            mapExtrinsicArgs('shieldedPool', 'claimFees', named({ assetId: 2, amount: '7' }))
        ).toEqual({ asset_id: 2, amount: '7' });
    });
});

describe('mapExtrinsicArgs — ethereum', () => {
    it('maps ethereum.transact with positional key', () => {
        const result = mapExtrinsicArgs(
            'ethereum',
            'transact',
            positional({ type: 'EIP1559', value: '0' })
        );
        expect(result['transaction']).toBeDefined();
    });

    it('maps ethereum.transact with semantic key', () => {
        const tx = { type: 'EIP1559', gasLimit: '21000' };
        const result = mapExtrinsicArgs('ethereum', 'transact', named({ transaction: tx }));
        expect(result['transaction']).toEqual(tx);
    });
});

describe('mapExtrinsicArgs — zkVerifier', () => {
    it('passes a retired key-registry call through as given: the pallet has no calls', () => {
        const args = positional('circuit-shield', 1, '0xvkdata');
        expect(mapExtrinsicArgs('zkVerifier', 'register_verification_key', args)).toEqual(args);
    });
});

describe('mapEventData — passthrough', () => {
    it('returns original data for unknown event', () => {
        const raw = { arg0: 'foo', arg1: 'bar' };
        expect(mapEventData('unknownEvent', raw)).toEqual(raw);
    });
});

describe('mapEventData — shielded', () => {
    it('maps shielded event (semantic keys)', () => {
        const result = mapEventData(
            'shielded',
            named({
                depositor: '0xAlice',
                amount: '1000000000000000000',
                commitment: '0xcommit',
                encrypted_memo: '0xmemo',
                leaf_index: 5,
            })
        );
        expect(result['sender']).toBe('0xAlice');
        expect(result['index']).toBe(5);
    });

    it('leaves balances Deposit and Withdraw to the balances mapping', () => {
        for (const method of ['deposit', 'withdraw']) {
            expect(mapEventData(method, positional('0xWho', '500'))).toEqual({
                who: '0xWho',
                amount: '500',
            });
        }
    });

    it('maps commitmentsInserted event', () => {
        const result = mapEventData(
            'commitmentsInserted',
            named({ commitments: ['0xc1'], encrypted_memos: ['0xm1'], leaf_indices: [0] })
        );
        expect(result).toEqual({ commitments: ['0xc1'], memos: ['0xm1'], indices: [0] });
    });

    it('maps unshielded event with its change note (positional keys)', () => {
        const result = mapEventData(
            'unshielded',
            positional('0xnull', '2000000000000000000', '0xrecip', '0xchange', '0xmemo', 7)
        );
        expect(result['nullifier']).toBe('0xnull');
        expect(result['recipient']).toBe('0xrecip');
        expect(result['change_commitment']).toBe('0xchange');
        expect(result['change_memo']).toBe('0xmemo');
        expect(result['change_index']).toBe(7);
    });

    it('maps boundSpent event with its executor and change note', () => {
        const result = mapEventData(
            'BoundSpent',
            positional('0xnull', 3, '2000000000000000000', '0xexec', '0xchange', '0xmemo', 9)
        );
        expect(result).toMatchObject({
            nullifier: '0xnull',
            asset_id: 3,
            executor: '0xexec',
            change_commitment: '0xchange',
            change_memo: '0xmemo',
            change_index: 9,
        });
    });

    it('maps noteMinted event', () => {
        expect(
            mapEventData(
                'NoteMinted',
                named({ commitment: '0xc', asset_id: 3, value: '5', leaf_index: 4 })
            )
        ).toEqual({ commitment: '0xc', asset_id: 3, value: '5', index: 4 });
    });

    it('maps treeSealed event', () => {
        expect(mapEventData('treeSealed', positional(3, '0xroot', 0, 1048576))).toEqual({
            tree_id: 3,
            final_root: '0xroot',
            first_leaf_index: 0,
            leaf_count: 1048576,
        });
    });

    it('maps feeCredited and feesClaimed events', () => {
        for (const method of ['FeeCredited', 'feesClaimed']) {
            const positionalMapped = mapEventData(method, positional('0xV', 1, '4000'));
            expect(positionalMapped).toMatchObject({ validator: '0xV', asset_id: 1 });
            expect(positionalMapped['amount']).toMatch(/\d/);
            const namedMapped = mapEventData(
                method,
                named({ validator: '0xV', asset_id: 0, amount: '4000' })
            );
            expect(namedMapped).toMatchObject({ validator: '0xV', asset_id: 0 });
        }
    });

    it('maps merkleRootUpdated event (positional keys)', () => {
        const result = mapEventData('merkleRootUpdated', positional('0xold', '0xnew', 100));
        expect(result).toEqual({ old_root: '0xold', new_root: '0xnew', size: 100 });
    });
});

describe('mapEventData — system', () => {
    it('maps extrinsicSuccess', () => {
        const result = mapEventData('extrinsicSuccess', named({ dispatch_info: { weight: 100 } }));
        expect(result).toEqual({ dispatch_info: { weight: 100 } });
    });

    it('maps extrinsicFailed', () => {
        const result = mapEventData(
            'extrinsicFailed',
            positional({ module: 'balances', error: 'InsufficientBalance' }, { weight: 200 })
        );
        expect(result['dispatch_error']).toBeDefined();
        expect(result['dispatch_info']).toBeDefined();
    });

    it('maps newAccount', () => {
        const result = mapEventData('newAccount', named({ account: '0xNew' }));
        expect(result).toEqual({ account: '0xNew' });
    });
});

describe('mapEventData — balances', () => {
    it('maps transfer event', () => {
        const result = mapEventData('transfer', positional('0xFrom', '0xTo', '100'));
        expect(result).toEqual({ from: '0xFrom', to: '0xTo', amount: '100' });
    });

    it('maps reserved event', () => {
        const result = mapEventData('reserved', named({ who: '0xWho', amount: '50' }));
        expect(result).toEqual({ who: '0xWho', amount: '50' });
    });

    it('maps endowed event', () => {
        const result = mapEventData('endowed', positional('0xAccount', '1000'));
        expect(result).toEqual({ account: '0xAccount', free_balance: '1000' });
    });
});

describe('mapEventData — zk-verifier', () => {
    it('passes a retired key-lifecycle event through as given: the pallet has no events', () => {
        const data = positional('shield-v1', 2);
        expect(mapEventData('verificationKeyRegistered', data)).toEqual(data);
    });
});

describe('mapEventData — sincronía con los eventos del pallet', () => {
    it('nombra NullifiersSpent, que es lo que la cadena emite de verdad', () => {
        const result = mapEventData('NullifiersSpent', positional(['0xn1', '0xn2']));

        expect(result).toEqual({ nullifiers: ['0xn1', '0xn2'] });
    });

    it('y nombra CommitmentsInserted, su mitad complementaria', () => {
        const result = mapEventData('CommitmentsInserted', positional(['0xc1'], ['0xm1'], [7]));

        expect(result).toEqual({ commitments: ['0xc1'], memos: ['0xm1'], indices: [7] });
    });

    it('`Executed` de ethereum conserva sus cuatro campos', () => {
        const result = mapEventData(
            'Executed',
            named({
                from: '0xfrom',
                to: '0xto',
                transaction_hash: '0xtx',
                exit_reason: 'Succeed',
            })
        );

        expect(result).toEqual({
            from: '0xfrom',
            to: '0xto',
            transaction_hash: '0xtx',
            exit_reason: 'Succeed',
        });
    });

    it('y el `Executed` de EVM, que solo trae `address`, sigue resolviendo', () => {
        const result = mapEventData('Executed', named({ address: '0xevm' }));

        expect(result['from']).toBe('0xevm');
    });
});

describe('mapExtrinsicArgs — camelCase decoders', () => {
    const roots = ['0x' + '01'.repeat(32), '0x' + '02'.repeat(32)];

    it('maps a private transfer decoded in camelCase', () => {
        const mapped = mapExtrinsicArgs('shieldedPool', 'privateTransfer', {
            proof: '0xaa',
            merkleRoots: roots,
            nullifiers: ['0xn1', '0xn2'],
            commitments: ['0xc1', '0xc2'],
            encryptedMemos: ['0xm1', '0xm2'],
            assetId: 0,
            fee: '10',
            statementVersion: 3,
        });
        expect(mapped).toMatchObject({
            merkle_roots: roots,
            encrypted_memos: ['0xm1', '0xm2'],
            asset_id: 0,
            statement_version: 3,
        });
    });
});

describe('mapEventData returns data, not display', () => {
    it('keeps amounts as decoded', () => {
        const shielded = mapEventData('Shielded', {
            depositor: 'x',
            amount: 5_000_000_000_000_000_000n,
            commitment: '0x01',
            encrypted_memo: '0x',
            leaf_index: 3,
        });
        expect(shielded['amount']).toBe(5_000_000_000_000_000_000n);
    });

    it('tells the two Executed events apart by their pallet', () => {
        expect(mapEventData('Executed', { address: '0xab' }, 'evm')).toEqual({
            address: '0xab',
        });
        const ethereum = { from: '0x1', to: '0x2', transaction_hash: '0x3', exit_reason: 'ok' };
        expect(mapEventData('Executed', ethereum, 'ethereum')).toEqual(ethereum);
    });
});

describe('mapEventData pallet gating', () => {
    it("leaves another pallet's event of a known name as given", () => {
        const data = { 0: 'x', 1: 5 } as unknown as Record<string, unknown>;
        expect(mapEventData('Deposit', data, 'Treasury')).toBe(data);
        expect(mapEventData('Deposit', data, 'Balances')).toEqual({ who: 'x', amount: 5 });
    });

    it('maps the pool lifecycle events', () => {
        expect(mapEventData('LegacyPoolClosed', { to_treasury: 7n }, 'ShieldedPool')).toEqual({
            to_treasury: 7n,
        });
        expect(mapEventData('PoolReopened', { removed: 3n }, 'ShieldedPool')).toEqual({
            removed: 3n,
        });
    });
});
