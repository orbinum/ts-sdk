import { isConnectionLossError } from './is-connection-loss-error';
import type { TxLandingPollOptions } from './tx-landing-poll-options';

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * After a connection-loss error, polls `landed()` to learn whether the tx made it on
 * chain anyway: true only once confirmed; a real rejection or a tx that never appears
 * is false. A throwing `landed()` keeps polling, since the client is usually still
 * reconnecting.
 */
export async function txLandedAfterError(
    err: unknown,
    landed: () => Promise<boolean>,
    options: TxLandingPollOptions = {}
): Promise<boolean> {
    if (!isConnectionLossError(err)) return false;
    const attempts = options.attempts ?? 6;
    const intervalMs = options.intervalMs ?? 5_000;
    const sleep = options.sleep ?? defaultSleep;
    for (let i = 0; i < attempts; i++) {
        await sleep(intervalMs);
        try {
            if (await landed()) return true;
        } catch {
            continue;
        }
    }
    return false;
}
