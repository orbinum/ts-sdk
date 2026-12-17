import type { StateMachineId } from '../events';

/**
 * A dispatched GET request, its u64 fields `bigint` as `PostRequest`'s. `from` is our
 * own module id (a GET addresses storage, not a module, so it is where the answer is
 * routed back to); `keys` are the storage keys read, which against Hyperbridge must be
 * keys of its ISMP child trie, not its global state (`ISMP_CHILD_TRIE`). `height` is
 * the height on `dest` to read at, and must be one the source chain can already prove:
 * the response handler compares it for EQUALITY, so a height nobody holds a commitment
 * for can never be answered. `context` is application metadata echoed back, usually
 * `'0x'`.
 */
export interface GetRequest {
    source: StateMachineId;
    dest: StateMachineId;
    nonce: bigint;
    from: string;
    keys: string[];
    height: bigint;
    context: string;
    timeoutTimestamp: bigint;
}
