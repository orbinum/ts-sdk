/**
 * Rebuilding an ISMP request commitment off-chain: `keccak256(abi.encode(request))`,
 * Solidity ABI, NOT SCALE. `Request::encode()` is an inherent method that shadows the
 * SCALE `Encode` trait (`ismp-2606.1.0/src/router.rs:263-266`), so Rust reads as SCALE
 * while producing ABI words; a SCALE encoding hashes fine and yields a value the chain
 * never heard of, surfacing later as `UnknownRequest`. Two more traps, checked against
 * the pallet's output: `source`/`dest` are ABI `bytes` of the state machine's DISPLAY
 * string (`"SUBSTRATE-orbi"`, as `ismp_queryRequests` returns it), and a GET's field
 * order is not the Rust struct's. Reproducing a commitment joins an event to its request
 * and is what a relayer must do to prove one; the ABI is hand-rolled to keep the
 * dependency surface.
 */
export { encodeGetRequest } from './encode-get-request';
export { encodePostRequest } from './encode-post-request';
export { requestCommitment } from './request-commitment';
