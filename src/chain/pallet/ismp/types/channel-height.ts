import type { StateMachineId } from '../events';

/**
 * The health of one channel: `latestHeight` is the counterparty height this chain has
 * accepted a proof for. It climbing is the bridge working; frozen is the only symptom
 * of a stalled relayer.
 */
export interface ChannelHeight {
    stateId: StateMachineId;
    consensusStateId: string;
    latestHeight: bigint;
}
