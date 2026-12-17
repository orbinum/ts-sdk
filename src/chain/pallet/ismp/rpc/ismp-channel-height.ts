import type { RpcRequester } from '../../../rpc';
import type { ChannelHeight, StateMachineQuery } from '../types';
import { ismpLatestHeight } from './ismp-latest-height';

/** Whether a channel is alive and how far along; null, not a throw, while it is not onboarded yet. */
export async function ismpChannelHeight(
    node: RpcRequester,
    query: StateMachineQuery
): Promise<ChannelHeight | null> {
    const latestHeight = await ismpLatestHeight(node, query);
    if (latestHeight === null) return null;
    return {
        stateId: query.stateId,
        consensusStateId: query.consensusStateId,
        latestHeight,
    };
}
