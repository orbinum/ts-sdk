import type { StateMachineId } from '../identity';

/**
 * `StateMachineUpdated { state_machine_id, latest_height }`: a counterparty's finality
 * proven to a new height, pushed by the relayer about once a minute with no extrinsic:
 * channel health, not user activity. The id has both halves, the chain and the
 * consensus client tracking it, since the same chain can be tracked under several.
 */
export type StateMachineUpdatedEvent = {
    stateMachineId: StateMachineId;
    consensusStateId: string;
    latestHeight: bigint;
};
