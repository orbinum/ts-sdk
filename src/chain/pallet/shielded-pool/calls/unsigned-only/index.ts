/**
 * The shielded-pool calls the runtime accepts only unsigned. A spend carries no
 * account: the proof authorises it and the fee comes out of the note. A signature would
 * add the one thing the spend is built to hide, who sent it, and the runtime rejects it
 * only after the extrinsic, with the signer next to its nullifiers, has reached the node.
 */
export { assertNotSignedSpend } from './assert-not-signed-spend';
export { isOrWrapsUnsignedOnlyCall } from './is-or-wraps-unsigned-only-call';
