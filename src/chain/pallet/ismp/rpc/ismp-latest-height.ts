import type { RpcRequester } from '../../../rpc';
import type { StateMachineQuery } from '../types';

/**
 * The latest counterparty height this chain has proven, or null when the channel is
 * unknown to it: no consensus client for that state machine, or one not yet advanced
 * (the RPC does not tell them apart; both mean "not usable yet").
 */
export async function ismpLatestHeight(
    node: RpcRequester,
    query: StateMachineQuery
): Promise<bigint | null> {
    try {
        const raw = await node.request<number | string>('ismp_queryStateMachineLatestHeight', [
            { state_id: query.stateId, consensus_state_id: query.consensusStateId },
        ]);
        return BigInt(raw);
    } catch {
        return null;
    }
}
