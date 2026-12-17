import type { RpcRequester } from '../../../rpc';
import type { ChainInfo, RawRuntimeVersion } from '../../types';

/**
 * The chain's name, spec version, SS58 prefix and token, from `system_chain`,
 * `state_getRuntimeVersion` and `system_properties`; prefix 42, `ORB` and 18 decimals
 * when the node does not say.
 */
export async function getChainInfo(node: RpcRequester): Promise<ChainInfo> {
    const [chainName, version, props] = await Promise.all([
        node.request<string>('system_chain', []),
        node.request<RawRuntimeVersion>('state_getRuntimeVersion', []),
        node.request<{
            tokenSymbol?: string | string[];
            tokenDecimals?: number | number[];
        }>('system_properties', []),
    ]);

    const rawSymbol = props.tokenSymbol;
    const rawDecimals = props.tokenDecimals;

    return {
        name: chainName,
        version: String(version.specVersion),
        ss58Prefix: version.ss58Prefix ?? 42,
        symbol: Array.isArray(rawSymbol) ? (rawSymbol[0] ?? 'ORB') : (rawSymbol ?? 'ORB'),
        decimals: Array.isArray(rawDecimals) ? (rawDecimals[0] ?? 18) : (rawDecimals ?? 18),
    };
}
