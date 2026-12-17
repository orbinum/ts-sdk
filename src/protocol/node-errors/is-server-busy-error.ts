import { SERVER_BUSY_CODE } from './server-busy-code';
import { SERVER_BUSY_TEXT } from './server-busy-text';

/**
 * Whether `error` is the node refusing a request because it is momentarily full.
 * That is load, never a verdict on a note: retrying shortly succeeds, and reading it
 * as "commitment not found" would purge a real note.
 */
export function isServerBusyError(error: unknown): boolean {
    if (error && typeof error === 'object' && 'code' in error && error.code === SERVER_BUSY_CODE) {
        return true;
    }
    const message = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
    return SERVER_BUSY_TEXT.test(message);
}
