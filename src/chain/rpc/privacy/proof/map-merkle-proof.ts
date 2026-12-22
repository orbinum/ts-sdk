import { isCanonicalDigestHex } from '../../../../foundation';
import { isValidLeafIndex, treeIdOf } from '../../../../protocol/forest';
import { MERKLE_DEPTH } from '../../../../protocol/merkle';
import type { PrivacyMerkleProof } from '../../types';

/**
 * A node's Merkle proof with its fields camelCased, checked first: a real leaf index,
 * the tree it names being that index's tree, depth `MERKLE_DEPTH` with a
 * sibling per level, and the root and every sibling a canonical 48-byte digest.
 * A malformed answer throws rather than reaching a prover, where it would fail late or
 * name another position.
 */
const fail = (what: string): never => {
    throw new Error(`merkle proof: the node returned ${what}`);
};

const digestHex = (v: unknown, what: string): string => (isCanonicalDigestHex(v) ? v : fail(what));

export function mapMerkleProof(raw: unknown): PrivacyMerkleProof {
    if (!raw || typeof raw !== 'object') return fail('no proof');
    const leafIndex: unknown = Reflect.get(raw, 'leaf_index');
    if (typeof leafIndex !== 'number' || !isValidLeafIndex(leafIndex)) {
        return fail('an invalid leaf index');
    }
    const treeId: unknown = Reflect.get(raw, 'tree_id');
    if (typeof treeId !== 'number' || treeId !== treeIdOf({ leafIndex })) {
        return fail('a tree id that is not the leaf’s');
    }
    if (Reflect.get(raw, 'tree_depth') !== MERKLE_DEPTH) fail('an unexpected tree depth');
    const path: unknown = Reflect.get(raw, 'path');
    if (!Array.isArray(path) || path.length !== MERKLE_DEPTH) {
        return fail('a path of the wrong length');
    }
    return {
        path: path.map((s: unknown) => digestHex(s, 'a malformed sibling')),
        leafIndex,
        treeDepth: MERKLE_DEPTH,
        treeId,
        root: digestHex(Reflect.get(raw, 'root'), 'a malformed root'),
    };
}
