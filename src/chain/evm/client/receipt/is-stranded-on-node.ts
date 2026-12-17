import { evmHttpSend, evmRequestNullable } from '../request';

/**
 * Whether the peer at `peerRpcUrl` does not know a transaction the submitting node
 * does. False without a peer and on any peer error: an unreachable peer is not
 * evidence that a live transaction is stranded.
 */
export async function isStrandedOnNode(
    peerRpcUrl: string | undefined,
    txHash: string
): Promise<boolean> {
    if (!peerRpcUrl) return false;
    try {
        return (
            (await evmRequestNullable(evmHttpSend(peerRpcUrl), 'eth_getTransactionByHash', [
                txHash,
            ])) === null
        );
    } catch {
        return false;
    }
}
