import { describe, expect, it, vi } from 'vitest';
import { PrivacyModule } from '../../../src/chain/rpc';
import type { SubstrateClient } from '../../../src/chain/substrate/client';
import { wordsDigest } from '../../../src/foundation';
import { hashPair, MERKLE_DEPTH, zeroHash } from '../../../src/protocol';

/**
 * Tests for `PrivacyModule`: `getMerkleRoot`, `getMerkleProof`, `getNullifierStatus`,
 * `getPoolStats`, `getMerkleProofByCommitment`, `getSubtreeRoots` and `getLeafWindow`, each
 * node answer checked before it is believed.
 *
 * `WORD_AT_P`: a digest whose first little-endian word is the KoalaBear prime, never
 * canonical.
 */
const WORD_AT_P = '0x' + '0100007f' + '00'.repeat(44);
const LEAVES = [11, 22, 33, 44].map((n) => wordsDigest([n, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]));
const nodeProof = (local: number) => {
    const layers: string[][] = [LEAVES];
    for (let l = 0; l < MERKLE_DEPTH; l++) {
        const cur = layers[l]!;
        const next: string[] = [];
        for (let i = 0; i < cur.length; i += 2)
            next.push(hashPair(cur[i]!, cur[i + 1] ?? zeroHash(l)));
        layers.push(next);
    }
    return {
        root: layers[MERKLE_DEPTH]![0]!,
        path: Array.from(
            { length: MERKLE_DEPTH },
            (_, l) => layers[l]![(local >> l) ^ 1] ?? zeroHash(l)
        ),
        leaf_index: local,
        tree_depth: MERKLE_DEPTH,
        tree_id: 0,
    };
};
const camel = (raw: ReturnType<typeof nodeProof>) => ({
    path: raw.path,
    leafIndex: raw.leaf_index,
    treeDepth: raw.tree_depth,
    treeId: raw.tree_id,
    root: raw.root,
});
function makeSubstrate(responses: Record<string, unknown>): SubstrateClient {
    return {
        request: vi.fn(async (method: string, _params: unknown[]) => {
            if (method in responses) return responses[method];
            throw new Error(`Unexpected RPC method: ${method}`);
        }),
    } as unknown as SubstrateClient;
}

describe('PrivacyModule.getMerkleRoot', () => {
    it('calls the rpc-v2 merkle root endpoint', async () => {
        const substrate = makeSubstrate({ privacy_getMerkleRoot: LEAVES[0] });
        const root = await new PrivacyModule(substrate).getMerkleRoot();
        expect(root).toBe(LEAVES[0]);
        expect(substrate.request).toHaveBeenCalledWith('privacy_getMerkleRoot', []);
    });

    it.each([['0xroot'], [WORD_AT_P], [null]])('refuses the root %s', async (answer) => {
        const substrate = makeSubstrate({ privacy_getMerkleRoot: answer });
        await expect(new PrivacyModule(substrate).getMerkleRoot()).rejects.toThrow(/merkle root/);
    });
});

describe('PrivacyModule.getMerkleProof', () => {
    it('maps the snake_case answer, sending the index as is', async () => {
        const substrate = makeSubstrate({ privacy_getMerkleProof: nodeProof(3) });
        expect(await new PrivacyModule(substrate).getMerkleProof(3)).toEqual(camel(nodeProof(3)));
        expect(substrate.request).toHaveBeenCalledWith('privacy_getMerkleProof', [3]);
    });

    it('refuses an index no tree holds before asking', async () => {
        const substrate = makeSubstrate({});
        for (const bad of [-1, 2 ** 32, 1.5, Number.NaN]) {
            await expect(new PrivacyModule(substrate).getMerkleProof(bad)).rejects.toThrow(
                RangeError
            );
        }
        expect(substrate.request).not.toHaveBeenCalled();
    });

    it.each([
        ['no proof', null],
        ['another leaf', nodeProof(2)],
        ['a tree id that is not the leaf’s', { ...nodeProof(3), tree_id: 1 }],
        ['no tree id', { ...nodeProof(3), tree_id: undefined }],
        ['another depth', { ...nodeProof(3), tree_depth: 32 }],
        ['a short path', { ...nodeProof(3), path: nodeProof(3).path.slice(1) }],
        ['a short sibling', { ...nodeProof(3), path: ['0xaa', ...nodeProof(3).path.slice(1)] }],
        [
            'a sibling with a word at p',
            { ...nodeProof(3), path: [WORD_AT_P, ...nodeProof(3).path.slice(1)] },
        ],
        ['a malformed root', { ...nodeProof(3), root: '0xr' }],
        ['a negative index', { ...nodeProof(3), leaf_index: -1 }],
    ])('refuses %s', async (_case, answer) => {
        const substrate = makeSubstrate({ privacy_getMerkleProof: answer });
        await expect(new PrivacyModule(substrate).getMerkleProof(3)).rejects.toThrow(
            /merkle proof/
        );
    });
});

describe('PrivacyModule.getNullifierStatus', () => {
    const N = LEAVES[1]!;
    it('maps snake_case response to camelCase shape', async () => {
        const substrate = makeSubstrate({
            privacy_getNullifierStatus: {
                nullifier: N.toUpperCase().replace('0X', '0x'),
                is_spent: true,
            },
        });
        const status = await new PrivacyModule(substrate).getNullifierStatus(N);
        expect(status).toEqual({ nullifier: N, isSpent: true });
        expect(substrate.request).toHaveBeenCalledWith('privacy_getNullifierStatus', [N]);
    });

    it.each([
        ['a non-boolean is_spent', { nullifier: N, is_spent: 'false' }],
        ['no is_spent', { nullifier: N }],
        ['another nullifier', { nullifier: LEAVES[2], is_spent: false }],
        ['nothing', null],
    ])('refuses %s', async (_case, answer) => {
        const substrate = makeSubstrate({ privacy_getNullifierStatus: answer });
        await expect(new PrivacyModule(substrate).getNullifierStatus(N)).rejects.toThrow(
            /nullifier status/
        );
    });

    it('refuses a nullifier that is not a canonical digest before asking', async () => {
        const substrate = makeSubstrate({});
        for (const bad of ['0xdead', WORD_AT_P]) {
            await expect(new PrivacyModule(substrate).getNullifierStatus(bad)).rejects.toThrow(
                TypeError
            );
        }
        expect(substrate.request).not.toHaveBeenCalled();
    });
});

describe('PrivacyModule.getPoolStats', () => {
    it('preserves u128 values as decimal strings and maps balances', async () => {
        const substrate = makeSubstrate({
            privacy_getPoolStats: {
                merkle_root: LEAVES[0],
                commitment_count: 12,
                nullifier_count: 7,
                total_balance: '1000000000000000000',
                asset_balances: [
                    { asset_id: 0, balance: '900000000000000000' },
                    { asset_id: 1, balance: '1000' },
                ],
                tree_depth: 20,
            },
        });
        const stats = await new PrivacyModule(substrate).getPoolStats();
        expect(stats).toEqual({
            merkleRoot: LEAVES[0],
            commitmentCount: 12,
            nullifierCount: 7,
            totalBalance: '1000000000000000000',
            assetBalances: [
                { assetId: 0, balance: '900000000000000000' },
                { assetId: 1, balance: '1000' },
            ],
            treeDepth: 20,
        });
        expect(substrate.request).toHaveBeenCalledWith('privacy_getPoolStats', []);
    });

    it('exposes nullifierCount for active-notes estimation', async () => {
        const substrate = makeSubstrate({
            privacy_getPoolStats: {
                merkle_root: LEAVES[0],
                commitment_count: 20,
                nullifier_count: 8,
                total_balance: '0',
                asset_balances: [],
                tree_depth: 20,
            },
        });
        const stats = await new PrivacyModule(substrate).getPoolStats();
        expect(stats.nullifierCount).toBe(8);
        expect(stats.commitmentCount - stats.nullifierCount).toBe(12);
    });

    it.each([
        ['no balance fields', {}],
        ['a numeric balance', { total_balance: 1000 }],
        ['a balance past u128', { total_balance: (1n << 128n).toString() }],
        ['a negative count', { commitment_count: -1 }],
        ['a malformed root', { merkle_root: '0xroot' }],
        ['another depth', { tree_depth: 32 }],
        ['an asset id past u32', { asset_balances: [{ asset_id: 2 ** 32, balance: '1' }] }],
    ])('refuses %s', async (_case, patch) => {
        const base = {
            merkle_root: LEAVES[0],
            commitment_count: 12,
            nullifier_count: 7,
            total_balance: '5',
            asset_balances: [],
            tree_depth: 20,
        };
        const answer =
            _case === 'no balance fields'
                ? {
                      merkle_root: LEAVES[0],
                      commitment_count: 12,
                      nullifier_count: 7,
                      tree_depth: 20,
                  }
                : { ...base, ...patch };
        const substrate = makeSubstrate({ privacy_getPoolStats: answer });
        await expect(new PrivacyModule(substrate).getPoolStats()).rejects.toThrow(/pool stats/);
    });
});

describe('PrivacyModule.getMerkleProofByCommitment', () => {
    it('takes root and path from the one atomic endpoint, checked against the commitment', async () => {
        const substrate = makeSubstrate({
            privacy_getMerkleProofByCommitment: nodeProof(2),
        });
        const proof = await new PrivacyModule(substrate).getMerkleProofByCommitment(LEAVES[2]!);
        expect(proof).toEqual(camel(nodeProof(2)));
        expect(substrate.request).toHaveBeenCalledWith('privacy_getMerkleProofByCommitment', [
            LEAVES[2]!,
        ]);
        expect(substrate.request).not.toHaveBeenCalledWith('privacy_getMerkleRoot', []);
    });

    it('refuses a path that does not take the commitment to the root', async () => {
        const substrate = makeSubstrate({
            privacy_getMerkleProofByCommitment: nodeProof(1),
        });
        await expect(
            new PrivacyModule(substrate).getMerkleProofByCommitment(LEAVES[2]!)
        ).rejects.toThrow(/does not take the commitment/);
    });

    it('refuses a commitment that is not 48-byte hex before asking', async () => {
        const substrate = makeSubstrate({});
        await expect(
            new PrivacyModule(substrate).getMerkleProofByCommitment('0x01')
        ).rejects.toThrow(TypeError);
        await expect(
            new PrivacyModule(substrate).getMerkleProofByCommitment(WORD_AT_P)
        ).rejects.toThrow(/canonical/);
        expect(substrate.request).not.toHaveBeenCalled();
    });
});

describe('PrivacyModule.getSubtreeRoots', () => {
    const root = (b: string) => '0x' + b.repeat(47) + '00';
    const raw = {
        tree_id: 1,
        level: 6,
        tree_leaves: 130,
        sealed: false,
        root: root('09'),
        start: 0,
        roots: [root('0a'), root('0b'), root('0c')],
    };

    it('maps the response and passes tree, start and count', async () => {
        const substrate = makeSubstrate({ privacy_getSubtreeRoots: raw });
        const page = await new PrivacyModule(substrate).getSubtreeRoots(1, 0, 4096);
        expect(page).toEqual({
            treeId: 1,
            level: 6,
            treeLeaves: 130,
            sealed: false,
            root: root('09'),
            start: 0,
            roots: [root('0a'), root('0b'), root('0c')],
        });
        expect(substrate.request).toHaveBeenCalledWith('privacy_getSubtreeRoots', [1, 0, 4096]);
    });

    it('refuses a response that does not answer the request', async () => {
        const substrate = makeSubstrate({
            privacy_getSubtreeRoots: { ...raw, start: 7 },
        });
        await expect(new PrivacyModule(substrate).getSubtreeRoots(1, 0, 4096)).rejects.toThrow(
            /invalid subtree roots/
        );
    });

    it('retries a busy node', async () => {
        let calls = 0;
        const substrate = {
            request: vi.fn(async () => {
                if (++calls < 2)
                    throw Object.assign(new Error('Merkle proof queue is full'), {
                        code: -32009,
                    });
                return raw;
            }),
        } as unknown as SubstrateClient;
        await new PrivacyModule(substrate).getSubtreeRoots(1, 0, 4096);
        expect(calls).toBe(2);
    });
});

describe('PrivacyModule.getLeafWindow', () => {
    const raw = { window: 0, start: 0, total_leaves: 4, leaves: LEAVES };

    it('maps the response and passes the window', async () => {
        const substrate = makeSubstrate({ privacy_getLeafWindow: raw });
        const page = await new PrivacyModule(substrate).getLeafWindow(0);
        expect(page).toEqual({
            window: 0,
            start: 0,
            totalLeaves: 4,
            leaves: LEAVES,
        });
        expect(substrate.request).toHaveBeenCalledWith('privacy_getLeafWindow', [0]);
    });

    it('refuses a response that does not answer the request', async () => {
        const substrate = makeSubstrate({
            privacy_getLeafWindow: { ...raw, total_leaves: 5 },
        });
        await expect(new PrivacyModule(substrate).getLeafWindow(0)).rejects.toThrow(
            /invalid leaf window/
        );
    });

    it('asks nothing for a window no u32 names', async () => {
        const substrate = makeSubstrate({ privacy_getLeafWindow: raw });
        for (const w of [-1, 1.5, 2 ** 32, Number.NaN]) {
            await expect(new PrivacyModule(substrate).getLeafWindow(w)).rejects.toThrow(RangeError);
        }
        expect(substrate.request).not.toHaveBeenCalled();
    });

    it('retries a busy node', async () => {
        let calls = 0;
        const substrate = {
            request: vi.fn(async () => {
                if (++calls < 2)
                    throw Object.assign(new Error('Merkle proof queue is full'), {
                        code: -32009,
                    });
                return raw;
            }),
        } as unknown as SubstrateClient;
        await new PrivacyModule(substrate).getLeafWindow(0);
        expect(calls).toBe(2);
    });
});

describe('PrivacyModule — a busy node', () => {
    it('retries the proof by commitment until the node has room', async () => {
        let calls = 0;
        const substrate = {
            request: vi.fn(async () => {
                if (++calls < 3)
                    throw Object.assign(new Error('Merkle proof queue is full'), {
                        code: -32009,
                    });
                return { ...nodeProof(1), tree_id: 0 };
            }),
        } as unknown as SubstrateClient;
        const proof = await new PrivacyModule(substrate).getMerkleProofByCommitment(LEAVES[1]!);
        expect(proof.leafIndex).toBe(1);
        expect(calls).toBe(3);
    });

    it('does not retry a missing commitment', async () => {
        const substrate = {
            request: vi.fn(async () => {
                throw new Error('commitment not found');
            }),
        } as unknown as SubstrateClient;
        await expect(
            new PrivacyModule(substrate).getMerkleProofByCommitment(LEAVES[1]!)
        ).rejects.toThrow('not found');
        expect(substrate.request).toHaveBeenCalledTimes(1);
    });
});
