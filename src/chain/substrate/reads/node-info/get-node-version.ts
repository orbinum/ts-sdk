import type { RpcRequester } from '../../../rpc';

/** The node's software version string. */
export function getNodeVersion(node: RpcRequester): Promise<string> {
    return node.request<string>('system_version', []);
}
