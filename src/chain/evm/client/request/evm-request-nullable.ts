import type { EvmSend } from './evm-send';

/**
 * One EVM JSON-RPC call through `send` whose `null` result is a valid answer (a receipt
 * not mined yet, a transaction the node no longer knows). Throws on a transport or RPC
 * error.
 *
 * SAFETY: `T` is the caller's declaration of what `method` returns; JSON-RPC results are
 * not checked here, so the caller that names `T` vouches for it, as with every other
 * `evmRequest`.
 */
export async function evmRequestNullable<T>(
    send: EvmSend,
    method: string,
    params: unknown[] = []
): Promise<T | null> {
    return ((await send(method, params)) as T | undefined) ?? null;
}
