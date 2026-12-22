import { describe, it, expect, vi } from 'vitest';
import { ShieldedPoolModule } from '../../../../src/chain/pallet/shielded-pool';
import type { SubstrateClient } from '../../../../src/chain/substrate/client';
import { taggedMemo } from '../../../helpers/memo';
import { fakeSubmitSigned } from '../../../helpers/fake-submit-signed';

/** A canonical hidden owner: every little-endian word is below the KoalaBear prime. */
const hiddenOwner = (b: number) => '0x' + b.toString(16).padStart(2, '0').repeat(48);

const FINALIZED_OK: unknown = {
    txHash: '0xabc',
    ok: true,
    block: { hash: '0xblock', number: 42 },
};

const FINALIZED_ERR: unknown = {
    txHash: '0xerr',
    ok: false,
    block: { hash: '0xblock', number: 99 },
    dispatchError: { type: 'Module' },
};

function txClient(
    call: string,
    payload: unknown = FINALIZED_OK
): SubstrateClient & {
    _txEntry: ReturnType<typeof vi.fn>;
    _signAndSubmit: ReturnType<typeof vi.fn>;
} {
    const createAndSubmit = vi.fn().mockResolvedValue(payload);
    const txEntry = vi.fn().mockReturnValue({ createAndSubmit });
    return {
        request: vi.fn(),
        trackTx: <T>(p: Promise<T>) => p,
        submitSigned: fakeSubmitSigned,
        unsafe: { tx: { ShieldedPool: { [call]: txEntry } } },
        _txEntry: txEntry,
        _signAndSubmit: createAndSubmit,
    } as unknown as SubstrateClient & {
        _txEntry: ReturnType<typeof vi.fn>;
        _signAndSubmit: ReturnType<typeof vi.fn>;
    };
}

const mockSigner = { publicKey: new Uint8Array(32).fill(7) } as never;

const SHIELD_PARAMS = {
    assetId: 0,
    amount: 1000n,
    hiddenOwner: hiddenOwner(0x1b),
    encryptedMemo: taggedMemo(),
};

describe('ShieldedPoolModule.shield', () => {
    it('returns a TxResult on success', async () => {
        const mod = new ShieldedPoolModule(txClient('shield'));
        const result = await mod.shield(SHIELD_PARAMS, mockSigner);
        expect(result.txHash).toBe('0xabc');
        expect(result.ok).toBe(true);
        expect(result.blockNumber).toBe(42);
    });

    it('maps blockHash from block.hash', async () => {
        const mod = new ShieldedPoolModule(txClient('shield'));
        const result = await mod.shield(SHIELD_PARAMS, mockSigner);
        expect(result.blockHash).toBe('0xblock');
    });

    it('calls createAndSubmit with the provided signer', async () => {
        const client = txClient('shield');
        const mod = new ShieldedPoolModule(client);
        await mod.shield(SHIELD_PARAMS, mockSigner);
        expect(client._signAndSubmit).toHaveBeenCalledWith(expect.objectContaining(mockSigner));
    });

    it('calls the shield tx entry exactly once', async () => {
        const client = txClient('shield');
        const mod = new ShieldedPoolModule(client);
        await mod.shield(SHIELD_PARAMS, mockSigner);
        expect(client._txEntry).toHaveBeenCalledTimes(1);
    });

    it('passes the hidden owner and no proof', async () => {
        const client = txClient('shield');
        const mod = new ShieldedPoolModule(client);
        await mod.shield(SHIELD_PARAMS, mockSigner);
        const [args] = client._txEntry.mock.calls[0] as [Record<string, unknown>];
        expect(args['hidden_owner']).toBe(SHIELD_PARAMS.hiddenOwner);
        expect(args['amount']).toBe(SHIELD_PARAMS.amount);
        expect(args).not.toHaveProperty('proof');
        expect(args).not.toHaveProperty('statement_version');
    });

    it('refuses a zero or non-canonical hidden owner before building the tx', async () => {
        const client = txClient('shield');
        const mod = new ShieldedPoolModule(client);
        for (const bad of [hiddenOwner(0), hiddenOwner(0x7f), hiddenOwner(0xff)]) {
            await expect(
                mod.shield({ ...SHIELD_PARAMS, hiddenOwner: bad }, mockSigner)
            ).rejects.toThrow(/shield\.hiddenOwner/);
        }
        expect(client._txEntry).not.toHaveBeenCalled();
    });

    it('returns error info when tx fails', async () => {
        const client = txClient('shield', FINALIZED_ERR);
        const mod = new ShieldedPoolModule(client);
        const result = await mod.shield(SHIELD_PARAMS, mockSigner);
        expect(result.ok).toBe(false);
        expect((result as { error?: string }).error).toBe('Module');
    });

    it('throws when pallet is missing from runtime metadata', async () => {
        const client = { request: vi.fn(), unsafe: { tx: {} } } as unknown as SubstrateClient;
        const mod = new ShieldedPoolModule(client);
        await expect(mod.shield(SHIELD_PARAMS, mockSigner)).rejects.toThrow(
            /Pallet "ShieldedPool" not found/
        );
    });

    it('throws when call is missing from pallet', async () => {
        const client = {
            request: vi.fn(),
            trackTx: <T>(p: Promise<T>) => p,
            submitSigned: fakeSubmitSigned,
            unsafe: { tx: { ShieldedPool: {} } },
        } as unknown as SubstrateClient;
        const mod = new ShieldedPoolModule(client);
        await expect(mod.shield(SHIELD_PARAMS, mockSigner)).rejects.toThrow(
            /Call "ShieldedPool.shield" not found/
        );
    });

    it('throws when encryptedMemo has wrong size', async () => {
        const client = txClient('shield');
        const mod = new ShieldedPoolModule(client);
        const params = { ...SHIELD_PARAMS, encryptedMemo: new Uint8Array(100) };
        await expect(mod.shield(params, mockSigner)).rejects.toThrow(
            /EncryptedMemo: not a TAGGED.*got 100 bytes/
        );
    });
});

describe('ShieldedPoolModule.claimFees', () => {
    it('signs claim_fees with the asset and amount', async () => {
        const client = txClient('claim_fees');
        const result = await new ShieldedPoolModule(client).claimFees(
            { assetId: 3, amount: 500n },
            mockSigner
        );
        expect(client._txEntry).toHaveBeenCalledWith({ asset_id: 3, amount: 500n });
        expect(client._signAndSubmit).toHaveBeenCalledWith(expect.objectContaining(mockSigner));
        expect(result.ok).toBe(true);
    });

    it('refuses bad parameters before building the tx', async () => {
        const client = txClient('claim_fees');
        const mod = new ShieldedPoolModule(client);
        await expect(mod.claimFees({ assetId: 0, amount: 0n }, mockSigner)).rejects.toThrow(
            'claimFees.amount'
        );
        await expect(mod.claimFees({ assetId: 0, amount: 1n << 128n }, mockSigner)).rejects.toThrow(
            'claimFees.amount'
        );
        await expect(mod.claimFees({ assetId: 2 ** 32, amount: 1n }, mockSigner)).rejects.toThrow(
            'claimFees.assetId'
        );
        await expect(mod.claimFees({ assetId: -1, amount: 1n }, mockSigner)).rejects.toThrow(
            'claimFees.assetId'
        );
        expect(client._txEntry).not.toHaveBeenCalled();
    });

    it('surfaces a dispatch failure as ok: false', async () => {
        const result = await new ShieldedPoolModule(
            txClient('claim_fees', FINALIZED_ERR)
        ).claimFees({ assetId: 0, amount: 1n }, mockSigner);
        expect(result.ok).toBe(false);
    });
});

const ALICE_SS58 = '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY';
const ALICE_HEX = '0xd43593c715fdd31c61141abd04a99fd6822c8558854ccde39a5684e7a56da27d';

function readsClient(pending: unknown) {
    const getValue = vi.fn().mockResolvedValue(pending);
    const api = {
        fee_parameters: vi.fn().mockResolvedValue({
            storage_weight: 12_800_000_000n,
            boundary_fee: 2_500,
            boundary_fee_cap: 10n ** 21n,
        }),
        storage_price: vi.fn().mockResolvedValue(640_000_000_000_000n),
        transfer_fee: vi.fn().mockResolvedValue(3_000n),
        unshield_fee: vi.fn().mockResolvedValue(undefined),
        bound_spend_fee: vi.fn().mockResolvedValue('7000'),
        boundary_fee: vi.fn().mockResolvedValue(25n),
    };
    const client = {
        request: vi.fn(),
        trackTx: <T>(p: Promise<T>) => p,
        submitSigned: fakeSubmitSigned,
        unsafe: {
            query: { ShieldedPool: { PendingFees: { getValue } } },
            apis: { ShieldedPoolRuntimeApi: api },
        },
    } as unknown as SubstrateClient;
    return { client, getValue, api };
}

describe('ShieldedPoolModule.pendingFees', () => {
    it('reads PendingFees(account, assetId) as a bigint', async () => {
        const { client, getValue } = readsClient(1_234n);
        const fees = await new ShieldedPoolModule(client).pendingFees(ALICE_SS58, 0);
        expect(fees).toBe(1_234n);
        expect(getValue).toHaveBeenCalledWith(ALICE_SS58, 0);
    });

    it('accepts an AccountId32 hex, keyed by its SS58 form', async () => {
        const { client, getValue } = readsClient(0n);
        await new ShieldedPoolModule(client).pendingFees(ALICE_HEX, 7);
        expect(getValue).toHaveBeenCalledWith(ALICE_SS58, 7);
    });

    it('normalizes a number or string value to bigint', async () => {
        expect(await new ShieldedPoolModule(readsClient(5).client).pendingFees(ALICE_SS58, 0)).toBe(
            5n
        );
        expect(
            await new ShieldedPoolModule(
                readsClient('340282366920938463463374607431768211455').client
            ).pendingFees(ALICE_SS58, 0)
        ).toBe((1n << 128n) - 1n);
    });

    it('refuses a non-address or a bad asset id before reading', async () => {
        const { client, getValue } = readsClient(0n);
        const mod = new ShieldedPoolModule(client);
        await expect(mod.pendingFees('not-an-address', 0)).rejects.toThrow('pendingFees.account');
        await expect(mod.pendingFees(ALICE_SS58, 2 ** 32)).rejects.toThrow('pendingFees.assetId');
        expect(getValue).not.toHaveBeenCalled();
    });
});

describe('ShieldedPoolModule fee quotes', () => {
    const best = { at: 'best' };

    it('reads the fee schedule', async () => {
        const { client } = readsClient(0n);
        expect(await new ShieldedPoolModule(client).feeParameters()).toEqual({
            storageWeight: 12_800_000_000n,
            boundaryFee: 2_500,
            boundaryFeeCap: 10n ** 21n,
        });
    });

    it('reads what a kilobyte of storage costs now', async () => {
        const { client } = readsClient(0n);
        expect(await new ShieldedPoolModule(client).storagePrice()).toBe(640_000_000_000_000n);
    });

    it('asks the chain for each quote, null for what it would refuse', async () => {
        const { client, api } = readsClient(0n);
        const pool = new ShieldedPoolModule(client);
        expect(await pool.transferFee(0, [101, 1317])).toBe(3_000n);
        expect(api.transfer_fee).toHaveBeenCalledWith(0, [101, 1317], best);
        expect(await pool.unshieldFee(0)).toBeNull();
        expect(api.unshield_fee).toHaveBeenCalledWith(0, undefined, best);
        const action = new Uint8Array([1, 2, 3]);
        expect(await pool.boundSpendFee(0, action, 101)).toBe(7_000n);
        expect(api.bound_spend_fee).toHaveBeenCalledWith(0, 101, action, best);
        expect(await pool.boundaryFee(0, 10_000n)).toBe(25n);
        expect(api.boundary_fee).toHaveBeenCalledWith(0, 10_000n, best);
    });

    it('refuses a bad asset, memo length or amount before asking', async () => {
        const { client, api } = readsClient(0n);
        const pool = new ShieldedPoolModule(client);
        await expect(pool.transferFee(2 ** 32, [1])).rejects.toThrow('asset');
        await expect(pool.transferFee(0, [-1])).rejects.toThrow('memoLens');
        await expect(pool.transferFee(0, Array(9).fill(1))).rejects.toThrow('memoLens');
        await expect(pool.unshieldFee(0, 1.5)).rejects.toThrow('changeMemoLen');
        await expect(pool.boundaryFee(0, -1n)).rejects.toThrow('amount');
        await expect(pool.boundaryFee(0, 2n ** 128n)).rejects.toThrow('amount');
        expect(api.transfer_fee).not.toHaveBeenCalled();
        expect(api.boundary_fee).not.toHaveBeenCalled();
    });
});

const ROOT = '0x' + 'ab'.repeat(48);

function rootsClient(s: { active?: string; expiresAt?: number; sealed?: number; now?: number }) {
    const historic = vi.fn().mockResolvedValue(s.expiresAt);
    const client = {
        request: vi.fn(),
        trackTx: <T>(p: Promise<T>) => p,
        submitSigned: fakeSubmitSigned,
        unsafe: {
            query: {
                ShieldedPool: {
                    PoseidonRoot: {
                        getValue: vi.fn().mockResolvedValue(s.active ?? '0x' + '00'.repeat(48)),
                    },
                    HistoricPoseidonRoots: { getValue: historic },
                    SealedRootIndex: { getValue: vi.fn().mockResolvedValue(s.sealed) },
                },
                System: { Number: { getValue: vi.fn().mockResolvedValue(s.now ?? 100) } },
            },
        },
    } as unknown as SubstrateClient;
    return { client, historic };
}

describe('ShieldedPoolModule.isKnownRoot', () => {
    const known = (s: Parameters<typeof rootsClient>[0], root = ROOT, minBlocksLeft?: number) =>
        new ShieldedPoolModule(rootsClient(s).client).isKnownRoot(root, { minBlocksLeft });

    it('accepts the active root, whatever its case', async () => {
        expect(await known({ active: ROOT.toUpperCase().replace('0X', '0x') })).toBe(true);
    });

    it('accepts a historic root inside its window, and the margin narrows it', async () => {
        expect(await known({ expiresAt: 150, now: 100 })).toBe(true);
        expect(await known({ expiresAt: 100, now: 100 })).toBe(true);
        expect(await known({ expiresAt: 150, now: 100 }, ROOT, 50)).toBe(true);
        expect(await known({ expiresAt: 150, now: 100 }, ROOT, 51)).toBe(false);
    });

    it('refuses an expired or unknown root', async () => {
        expect(await known({ expiresAt: 99, now: 100 })).toBe(false);
        expect(await known({})).toBe(false);
    });

    it("accepts a sealed tree's final root", async () => {
        expect(await known({ sealed: 3 })).toBe(true);
    });

    it('queries by the lower-case hex and refuses malformed input before reading', async () => {
        const { client, historic } = rootsClient({ expiresAt: 150 });
        const mod = new ShieldedPoolModule(client);
        await mod.isKnownRoot(ROOT.toUpperCase().replace('0X', '0x'));
        expect(historic).toHaveBeenCalledWith(ROOT);
        historic.mockClear();
        await expect(mod.isKnownRoot('0x1234')).rejects.toThrow('isKnownRoot.root');
        await expect(mod.isKnownRoot(ROOT, { minBlocksLeft: -1 })).rejects.toThrow(
            'isKnownRoot.minBlocksLeft'
        );
        expect(historic).not.toHaveBeenCalled();
    });
});
