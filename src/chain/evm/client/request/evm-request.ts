import { evmRequestNullable } from './evm-request-nullable';
import type { EvmSend } from './evm-send';

/** One EVM JSON-RPC call through `send`, typed; throws on a transport or RPC error and on a `null` result. */
export async function evmRequest<T>(
    send: EvmSend,
    method: string,
    params: unknown[] = []
): Promise<T> {
    const result = await evmRequestNullable<T>(send, method, params);
    if (result === null) {
        throw new Error(`EVM RPC returned null result for method "${method}"`);
    }
    return result;
}
