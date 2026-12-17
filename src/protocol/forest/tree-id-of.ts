import { isValidLeafIndex } from './is-valid-leaf-index';
import { LEAVES_PER_TREE } from './leaves-per-tree';

/**
 * The forest tree a note belongs to; tree 0 for a note without a valid leaf index.
 * Nothing about spending depends on it (each input is proved against its own root):
 * it only steers which pair coin selection prefers.
 */
export function treeIdOf(note: { leafIndex?: number }): number {
    const idx = note.leafIndex;
    return isValidLeafIndex(idx) ? Math.floor(idx / LEAVES_PER_TREE) : 0;
}
