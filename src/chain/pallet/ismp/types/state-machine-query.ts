import type { StateMachineId } from '../events';

/**
 * Which chain (`stateId`, e.g. `"KUSAMA-4009"`, Hyperbridge on Paseo), under which
 * consensus client (`consensusStateId`, 4 characters, e.g. `"PAS0"`). Every height query
 * needs both: the same chain can be tracked under more than one consensus client, so
 * `state_id` alone does not identify a channel.
 */
export interface StateMachineQuery {
    stateId: StateMachineId;
    consensusStateId: string;
}
