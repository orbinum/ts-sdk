/**
 * The STARK statements the chain verifies, as a constant and as the on-chain `u32` newtype.
 * Values MUST match the node's `CircuitId` constants
 * (`node/frame/zk-verifier/src/types/circuit_id.rs`), and ids are never reused: `Transfer`
 * (1) the private transfer, `Unshield` (2) a withdrawal from the pool and the bound spend
 * that shares its AIR. A shield takes no proof, so it has no statement.
 */
export const CircuitId = {
    Transfer: 1,
    Unshield: 2,
} as const;
export type CircuitId = (typeof CircuitId)[keyof typeof CircuitId];
