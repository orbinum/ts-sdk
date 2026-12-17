import type { StateMachineId, TimeoutTimestamp } from '../identity';
import type { RejectReason } from './reject-reason';

/**
 * `MessageRejected { source, reason, commitment }`: a message from an accepted source
 * that could not be understood; `bodyLen` is the size refused (with `TooLarge`, the
 * reason). Deliberately not an error: `Err` would revert the whole batch, destroying
 * unrelated messages a relayer delivered alongside it.
 */
export type MessageRejectedEvent = {
    source: StateMachineId;
    reason: RejectReason;
    commitment: string;
    bodyLen: number;
    nonce: bigint;
    timeoutTimestamp: TimeoutTimestamp;
};
