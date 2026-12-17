import type { StateMachineId } from '../events';

/**
 * A dispatched POST request, as `ismp_queryRequests` returns it. `from` and `to` are the
 * originating and destination module ids, `body` the opaque payload, all `0x` hex;
 * `timeoutTimestamp` is absolute unix seconds, `0n` for never (`TimeoutTimestamp`). The
 * u64 fields are `bigint`: `number` silently loses precision past 2^53, and the RPC
 * hands them over as JSON numbers, so a caller reading raw JSON must widen them
 * (`BigInt(raw.nonce)`) before hashing, or the commitment will not reproduce.
 */
export interface PostRequest {
    source: StateMachineId;
    dest: StateMachineId;
    nonce: bigint;
    from: string;
    to: string;
    timeoutTimestamp: bigint;
    body: string;
}
