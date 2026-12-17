import type { TxResult } from '../../client/types';
import type { SubstrateClient } from '../../substrate/client';
import { toTxResult } from '../result';

/**
 * Submits an unsigned (bare) transaction, as the runtime takes a private transfer or an
 * unshield, tracked by the client from `getBareTx` on (it reads the chain too).
 * `onBroadcast` fires just before the submit: the unsigned path has no event stream,
 * and that is the closest moment to "the tx left the wallet".
 */
export async function submitBareTx(
    tx: { getBareTx(): Promise<Uint8Array> },
    client: SubstrateClient,
    onBroadcast?: () => void
): Promise<TxResult> {
    return client.trackTx(
        (async () => {
            const bareTx = await tx.getBareTx();
            onBroadcast?.();
            return toTxResult(await client.submitUnsignedAndWatch(bareTx));
        })()
    );
}
