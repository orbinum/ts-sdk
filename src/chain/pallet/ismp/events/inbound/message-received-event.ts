import type { StateMachineId, TimeoutTimestamp } from '../identity';

/**
 * `MessageReceived { source, from, body_len, commitment }`: a message arrived and was
 * handled. The body is never emitted (remote-controlled data, stored in every block), so
 * `bodyLen` is all it says of the payload. `from` is the originating module id, recorded
 * but NOT authorised (the chain is pinned by the accepted-sources list and the contents
 * by a membership proof). `commitment` is the sender's, joining this to their
 * `Request`; `nonce` and `timeoutTimestamp` are the SENDER's, on their chain.
 */
export type MessageReceivedEvent = {
    source: StateMachineId;
    from: string;
    bodyLen: number;
    commitment: string;
    nonce: bigint;
    timeoutTimestamp: TimeoutTimestamp;
};
