/**
 * The `PrivateCall` pallet (`evm::private_call`, runtime spec 26), which reports each
 * call it runs. A private call is a `ShieldedPool.bound_spend`, not a call of this
 * pallet; its one call, root-only `recover_retired`, moves what spec-25 calls left at the
 * retired executor. `CallAccounts` records each call account used, with the 48-byte call
 * digest it was first reached with.
 */
export type { PrivateCallOutcome } from './private-call-outcome';
export { privateCallOutcome } from './private-call-outcome-of';
