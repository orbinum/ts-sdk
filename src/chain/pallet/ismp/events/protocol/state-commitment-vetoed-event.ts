import type { StateMachineId } from '../identity';

/**
 * `StateCommitmentVetoed { height, fisherman }`: a fisherman repudiated a proven state
 * commitment. Not an edge case: `veto_state_commitment` needs no proof and any collator
 * may call it; it rewinds the latest height without an update, so a consumer tracking
 * only `StateMachineUpdated` keeps reporting a repudiated height. Anything at or above
 * `height` is no longer proven; `fisherman` is `0x` hex, truncated to 32 bytes.
 */
export type StateCommitmentVetoedEvent = {
    stateMachineId: StateMachineId;
    consensusStateId: string;
    height: bigint;
    fisherman: string;
};
