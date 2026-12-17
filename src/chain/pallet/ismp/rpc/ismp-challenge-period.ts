import type { RpcRequester } from '../../../rpc';
import type { StateMachineQuery } from '../types';

/**
 * A channel's challenge period in seconds, or null when unknown. Zero is a real answer:
 * Hyperbridge's economic security comes from its relay chain, so a zero period is what
 * the solochain integration prescribes.
 */
export async function ismpChallengePeriod(
    node: RpcRequester,
    query: StateMachineQuery
): Promise<bigint | null> {
    try {
        const raw = await node.request<number | string>('ismp_queryChallengePeriod', [
            { state_id: query.stateId, consensus_state_id: query.consensusStateId },
        ]);
        return BigInt(raw);
    } catch {
        return null;
    }
}
