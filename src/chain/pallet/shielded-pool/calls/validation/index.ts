/**
 * Parameter checks for the pallet calls, shared with the precompile's `shield`
 * calldata: both reach the same dispatchable, so they must accept exactly the same
 * values. These throw: the parameters are the wallet's own outgoing call, so a bad one
 * is a bug in the caller, not hostile input to tolerate.
 */
export { assertClaimFeesParams } from './assert-claim-fees-params';
export { assertShieldParams } from './assert-shield-params';
export { assertDigest, assertPositiveU128, assertProof, assertU128, assertU32 } from './primitives';
