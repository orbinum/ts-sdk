const CONNECTION_LOSS_RE =
    /destroyed|disconnect|disjoint|chainhead stopped|unreachable|websocket|closed|timeout/i;

/**
 * Whether an error leaves a submit's outcome unknown rather than rejected: the
 * connection died mid-flight, including polkadot-api's `ChainHead disjointed` and
 * `ChainHead stopped`, the block subscription a submit is watched through dying.
 */
export function isConnectionLossError(err: unknown): boolean {
    const msg = err instanceof Error ? err.message : String(err);
    return CONNECTION_LOSS_RE.test(msg);
}
