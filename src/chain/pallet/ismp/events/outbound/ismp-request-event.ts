import type { StateMachineId } from '../identity';

/**
 * The protocol pallet's `Request { dest_chain, source_chain, request_nonce, commitment }`
 * for the same dispatch as `RequestDispatched`: the same message seen from the other
 * pallet, with the source and the per-source-chain nonce over all outgoing requests.
 */
export type IsmpRequestEvent = {
    destChain: StateMachineId;
    sourceChain: StateMachineId;
    requestNonce: bigint;
    commitment: string;
};
