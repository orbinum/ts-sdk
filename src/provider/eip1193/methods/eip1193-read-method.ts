import type { ORBINUM_EIP1193_METHODS } from './orbinum-eip1193-methods';

/** A method forwarded to the node: public state, no approval. */
export type Eip1193ReadMethod = (typeof ORBINUM_EIP1193_METHODS)['reads'][number];
