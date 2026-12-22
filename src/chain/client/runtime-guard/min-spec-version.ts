/**
 * Oldest runtime this SDK reads and encodes for: 48-byte digests and transfers of 2, 4
 * or 8 notes, private calls from keyless call accounts (`BoundAction::PrivateCall` at
 * index 3, no signature), private staking
 * priced on rewards not compounded yet, the nominator unbonding the runtime works out
 * (`EraPruning.FastUnbond`), bound spends and their signed texts, and spends priced by
 * the runtime (`ShieldedPoolRuntimeApi` v6: `transfer_fee`, `unshield_fee`,
 * `bound_spend_fee`, `storage_price`, `fee_parameters`, `boundary_fee`).
 */
export const MIN_SPEC_VERSION = 28;
