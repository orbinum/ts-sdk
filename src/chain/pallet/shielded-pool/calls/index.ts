/**
 * The shielded-pool calls: arguments by name in the shape PAPI's metadata-driven API
 * takes (the field names, not the order, must match the runtime's, so a renamed
 * parameter fails at encoding), checked first, then submitted. A host that signs a
 * shield through its own PAPI flow encodes exactly what the client does with
 * `shieldCallArgs`; spends are submitted unsigned only. A spend's args carry `work: 0n`;
 * submitting finds its work first (`spendTx`).
 */
export { claimFeesCallArgs, shieldCallArgs } from './args';
export { claimFees, shield } from './submit';
export { assertNotSignedSpend, isOrWrapsUnsignedOnlyCall } from './unsigned-only';
export {
    assertClaimFeesParams,
    assertDigest,
    assertPositiveU128,
    assertProof,
    assertShieldParams,
    assertU128,
    assertU32,
} from './validation';
