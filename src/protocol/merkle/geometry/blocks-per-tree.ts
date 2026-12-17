import { LEAVES_PER_TREE } from '../../forest';
import { LEAVES_PER_BLOCK } from './leaves-per-block';

/** Blocks in one tree: the most subtree roots a tree can have. */
export const BLOCKS_PER_TREE = LEAVES_PER_TREE / LEAVES_PER_BLOCK;
