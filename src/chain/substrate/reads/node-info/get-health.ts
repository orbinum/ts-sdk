import type { RpcRequester } from '../../../rpc';
import type { SystemHealth } from '../../types';

/** The node's peer count and sync status. */
export function getHealth(node: RpcRequester): Promise<SystemHealth> {
    return node.request<SystemHealth>('system_health', []);
}
