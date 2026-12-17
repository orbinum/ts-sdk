import type { CallName } from '../call-name';
import { callDetails } from './details';

/**
 * Whether a text signature may authorise `call`: only calls whose lines show every
 * parameter that moves value or authority. The runtime refuses any other call, so a
 * signer refuses to sign it rather than show a text that hides what it does.
 */
export function isTextSignable(call: Uint8Array, name: CallName | null): boolean {
    return name !== null && callDetails(call, name) !== null;
}
