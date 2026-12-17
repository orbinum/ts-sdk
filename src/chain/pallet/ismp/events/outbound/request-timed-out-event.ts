import type { RequestKind, StateMachineId, TimeoutTimestamp } from '../identity';

/**
 * `RequestTimedOut { dest, commitment }`: a request we dispatched expired undelivered;
 * the commitment is the one `RequestDispatched` recorded, closing out that request.
 * `kind` tells two failures apart: a POST never reached the destination, a GET's answer
 * never came back. `bodyLen` is 0 for a GET.
 */
export type RequestTimedOutEvent = {
    dest: StateMachineId;
    commitment: string;
    kind: RequestKind;
    nonce: bigint;
    timeoutTimestamp: TimeoutTimestamp;
    bodyLen: number;
};
