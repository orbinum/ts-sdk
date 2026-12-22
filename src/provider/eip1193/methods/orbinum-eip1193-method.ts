import type { ORBINUM_EIP1193_METHODS } from './orbinum-eip1193-methods';

/** A method Orbinum Wallet answers on its EIP-1193 provider. */
type Groups = typeof ORBINUM_EIP1193_METHODS;

export type OrbinumEip1193Method = Groups[keyof Groups][number];
