import { isServerBusyError } from '../../../protocol';
import type { BusyRetryOptions } from './busy-retry-options';

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Runs `request`, retrying only while the node answers busy (what "busy" means is
 * `protocol/node-errors`). Any other error, and the last busy one, propagates
 * unchanged.
 */
export async function withBusyRetry<T>(
    request: () => Promise<T>,
    { attempts = 4, baseDelayMs = 150, sleep = defaultSleep }: BusyRetryOptions = {}
): Promise<T> {
    for (let attempt = 1; ; attempt++) {
        try {
            return await request();
        } catch (error) {
            if (attempt >= attempts || !isServerBusyError(error)) throw error;
            const delay = baseDelayMs * 2 ** (attempt - 1);
            await sleep(delay + Math.random() * delay * 0.5);
        }
    }
}
