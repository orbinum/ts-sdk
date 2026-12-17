import type { RequestKind, StateMachineId, TimeoutTimestamp } from '../identity';

/**
 * `RequestDispatched { dest, to, commitment, nonce, timeout_timestamp, body_len, kind }`,
 * emitted by `dispatch_post()` or `dispatch_get()` when the ISMP dispatcher accepts a
 * request. `dest` is the final recipient chain, not the next hop (Hyperbridge is the
 * route). `to` is a module id of 8, 20 or 32 bytes: on a POST the DESTINATION's
 * receiving module, on a GET (no recipient) OUR own module, where the answer is routed
 * back; getting this backwards names the wrong chain. `commitment` is how the request is
 * looked up over RPC; `nonce` was read before the dispatcher consumed it, so it names
 * this request and matches the `ismp.Request` event of the same call; `bodyLen` is
 * always 0 for a GET. Self-sufficient: the request can be rebuilt from these fields and
 * hashed back to `commitment` (`requestCommitment`), as a relayer must to prove it.
 */
export type RequestDispatchedEvent = {
    dest: StateMachineId;
    to: string;
    commitment: string;
    nonce: bigint;
    timeoutTimestamp: TimeoutTimestamp;
    bodyLen: number;
    kind: RequestKind;
};
