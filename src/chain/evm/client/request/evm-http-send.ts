import { postJsonWithRetry, readJsonCapped } from '../../../rpc/http';
import type { EvmSend } from './evm-send';
import type { JsonRpcResponse } from './json-rpc-response';

const MAX_ERROR_MESSAGE = 200;

const isResponse = (body: unknown): body is JsonRpcResponse<unknown> =>
    typeof body === 'object' && body !== null && !Array.isArray(body) && 'id' in body;

const errorText = (message: unknown): string =>
    String(message)
        .replace(/[\p{Cc}\p{Cf}]/gu, '')
        .slice(0, MAX_ERROR_MESSAGE);

/**
 * The `EvmSend` that posts each call to the HTTP EVM endpoint at `rpcUrl`; throws on an
 * HTTP or RPC error, or on a body that is not the answer to this call. The node's error
 * message is shortened and stripped of control characters before it reaches the error.
 */
export function evmHttpSend(rpcUrl: string): EvmSend {
    return async (method, params) => {
        const res = await postJsonWithRetry(
            rpcUrl,
            JSON.stringify({ id: 1, jsonrpc: '2.0', method, params })
        );
        if (!res.ok) throw new Error(`EVM HTTP ${res.status}`);
        const json = await readJsonCapped(res);
        if (!isResponse(json) || json.id !== 1) throw new Error('EVM RPC: malformed response');
        if (json.error) {
            throw new Error(
                `EVM RPC [${Number(json.error.code)}]: ${errorText(json.error.message)}`
            );
        }
        return json.result;
    };
}
