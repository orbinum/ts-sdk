/**
 * A chain, as ISMP names it. The variant is part of the identity: ISMP compares the
 * whole SCALE variant, so `Polkadot(4009)` and `Kusama(4009)` are different chains and
 * must never be collapsed to the para id. The `ismp_*` RPCs serialise it as a string
 * (`"KUSAMA-1000"`, `"SUBSTRATE-orbi"`); decoded block events give the SCALE enum
 * (`StateMachineEnum`). A consumer that assumes one shape silently reads `undefined`
 * from the other.
 */
export type StateMachineId = string;
