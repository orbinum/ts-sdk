import { describe, expect, it, vi } from 'vitest';
import { AccountKeysModule } from '../../../../src/chain/pallet/account-keys';
import { toHex } from '../../../../src/foundation';
import { fakeSubmitSigned } from '../../../helpers/fake-submit-signed';

/** AccountKeysModule over a fake client: the registered key, the lock, the switch, and `bind_key`'s, `rotate_key`'s and `lock_classical`'s arguments; a rotation is sent with its consent's nonce. */
const ALICE = '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY';
const KEY = new Uint8Array(1312).fill(0x42);
const PROOF = new Uint8Array(2420).fill(0xab);
const CONSENT = new Uint8Array(2420).fill(0xcd);

function client(key: unknown, policy: unknown = { type: 'Accepted' }, locked: unknown = undefined) {
    const bind = vi.fn((args: unknown) => ({
        decodedCall: { type: 'AccountKeys', value: { type: 'bind_key', value: args } },
        createAndSubmit: async () => ({
            txHash: '0x1',
            block: { hash: '0x2', number: 3 },
            ok: true,
        }),
    }));
    const lock = vi.fn((args: unknown) => ({
        decodedCall: { type: 'AccountKeys', value: { type: 'lock_classical', value: args } },
        createAndSubmit: async () => ({
            txHash: '0x1',
            block: { hash: '0x2', number: 3 },
            ok: true,
        }),
    }));
    const rotate = vi.fn((args: unknown) => ({
        decodedCall: { type: 'AccountKeys', value: { type: 'rotate_key', value: args } },
        createAndSubmit: async () => ({
            txHash: '0x1',
            block: { hash: '0x2', number: 3 },
            ok: true,
        }),
    }));
    const submitSigned = vi.fn(fakeSubmitSigned);
    const request = vi.fn(async () => 7);
    const substrate = {
        trackTx: <T>(p: Promise<T>) => p,
        submitSigned,
        request,
        unsafe: {
            query: {
                AccountKeys: {
                    Keys: { getValue: vi.fn(async () => key) },
                    Classical: { getValue: vi.fn(async () => policy) },
                    Locked: { getValue: vi.fn(async () => locked) },
                },
            },
            tx: { AccountKeys: { bind_key: bind, rotate_key: rotate, lock_classical: lock } },
        },
    };
    return {
        module: new AccountKeysModule(substrate as never),
        bind,
        rotate,
        lock,
        submitSigned,
        request,
    };
}

describe('AccountKeysModule', () => {
    it('reads the bound key, or null', async () => {
        const bound = client({ type: 'MlDsa44', value: toHex(KEY) });
        expect(await bound.module.key(ALICE)).toEqual({ scheme: 'MlDsa44', publicKey: KEY });
        expect(await client(undefined).module.key(ALICE)).toBeNull();
    });

    it('reads the classical-signature switch', async () => {
        expect(await client(undefined).module.classicalSignatures()).toBe('Accepted');
        expect(await client(undefined, 'Refused').module.classicalSignatures()).toBe('Refused');
    });

    it('binds a key with its proof, both as ML-DSA-44', async () => {
        const { module, bind } = client(undefined);
        await module.bindKey(KEY, PROOF, {} as never).catch(() => {});
        expect(bind).toHaveBeenCalledWith({
            key: { type: 'MlDsa44', value: toHex(KEY) },
            proof: { type: 'MlDsa44', value: toHex(PROOF) },
        });
    });

    it('rotates with the new key, its proof and the consent, sent with the consent nonce', async () => {
        const { module, rotate, submitSigned } = client(undefined);
        const rotation = { publicKey: KEY, proof: PROOF, consent: CONSENT, nonce: 9 };
        await module.rotateKey(rotation, {} as never, { nonce: 3 }).catch(() => {});
        expect(rotate).toHaveBeenCalledWith({
            key: { type: 'MlDsa44', value: toHex(KEY) },
            proof: { type: 'MlDsa44', value: toHex(PROOF) },
            consent: { type: 'MlDsa44', value: toHex(CONSENT) },
        });
        expect(submitSigned.mock.calls[0]?.[2]).toEqual({ nonce: 9 });
    });

    it('reads the rotation nonce from the node', async () => {
        const { module, request } = client(undefined);
        expect(await module.rotationNonce(ALICE)).toBe(7);
        expect(request).toHaveBeenCalledWith('system_accountNextIndex', [ALICE]);
    });

    it('refuses a rotation of the wrong shape', () => {
        const { module } = client(undefined);
        const ok = { publicKey: KEY, proof: PROOF, consent: CONSENT, nonce: 0 };
        expect(() => module.rotateKey({ ...ok, publicKey: KEY.slice(1) }, {} as never)).toThrow(
            /1312/
        );
        expect(() => module.rotateKey({ ...ok, proof: PROOF.slice(1) }, {} as never)).toThrow(
            /proof.*2420/
        );
        expect(() => module.rotateKey({ ...ok, consent: CONSENT.slice(1) }, {} as never)).toThrow(
            /consent.*2420/
        );
        expect(() => module.rotateKey({ ...ok, nonce: -1 }, {} as never)).toThrow(/u32/);
        expect(() => module.rotateKey({ ...ok, nonce: 2 ** 32 }, {} as never)).toThrow(/u32/);
    });

    it('reads the lock, and locks with no arguments', async () => {
        expect(await client(undefined).module.isLocked(ALICE)).toBe(false);
        const { module, lock } = client(undefined, 'Accepted', 12);
        expect(await module.isLocked(ALICE)).toBe(true);
        await module.lockClassical({} as never).catch(() => {});
        expect(lock).toHaveBeenCalledWith({});
    });

    it('refuses a key or proof of the wrong length', () => {
        const { module } = client(undefined);
        expect(() => module.bindKey(KEY.slice(1), PROOF, {} as never)).toThrow(/1312/);
        expect(() => module.bindKey(KEY, PROOF.slice(1), {} as never)).toThrow(/2420/);
    });
});
