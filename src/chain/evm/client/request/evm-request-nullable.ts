import type { EvmSend } from './evm-send';

/**
 * One EVM JSON-RPC call through `send` whose `null` result is a valid answer (a receipt
 * not mined yet, a transaction the node no longer knows). Throws on a transport or RPC
 * error.
 */
export async function evmRequestNullable<T>(
    send: EvmSend,
    method: string,
    params: unknown[] = []
): Promise<T | null> {
    return ((await send(method, params)) as T | undefined) ?? null;
}
