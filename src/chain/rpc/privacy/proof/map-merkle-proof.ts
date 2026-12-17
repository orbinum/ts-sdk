import { isCanonicalDigestHex } from '../../../../foundation';
import { isValidLeafIndex, treeIdOf } from '../../../../protocol/forest';
import { MERKLE_DEPTH } from '../../../../protocol/merkle';
import type { PrivacyMerkleProof } from '../../types';

const fail = (what: string): never => {
    throw new Error(`merkle proof: the node returned ${what}`);
};

const digestHex = (v: unknown, what: string): string => (isCanonicalDigestHex(v) ? v : fail(what));

/**
 * A node's Merkle proof with its fields camelCased, checked first: a real leaf index,
 * the tree it names being that index's tree, depth `MERKLE_DEPTH` with a
 * sibling per level, and the root and every sibling a canonical 48-byte digest.
 * A malformed answer throws rather than reaching a prover, where it would fail late or
 * name another position.
 */
export function mapMerkleProof(raw: unknown): PrivacyMerkleProof {
    if (!raw || typeof raw !== 'object') return fail('no proof');
    const r = raw as Record<string, unknown>;
    const leafIndex = r['leaf_index'];
    if (!isValidLeafIndex(leafIndex as number)) return fail('an invalid leaf index');
    const treeId = r['tree_id'];
    if (treeId !== treeIdOf({ leafIndex: leafIndex as number })) {
        fail('a tree id that is not the leaf’s');
    }
    if (r['tree_depth'] !== MERKLE_DEPTH) fail('an unexpected tree depth');
    const path = r['path'];
    if (!Array.isArray(path) || path.length !== MERKLE_DEPTH) fail('a path of the wrong length');
    return {
        path: (path as unknown[]).map((s) => digestHex(s, 'a malformed sibling')),
        leafIndex: leafIndex as number,
        treeDepth: MERKLE_DEPTH,
        treeId: treeId as number,
        root: digestHex(r['root'], 'a malformed root'),
    };
}
