import type { CallName } from './call-name';
import { Ed25519TextSignatureError } from './ed25519-text-signature-error';
import { isTextSignable } from './summary';

/**
 * Refuses a call the runtime does not accept as text: its text would hide what it does
 * (the runtime would refuse it anyway, but only after the wallet signed).
 */
export function assertTextSignable(call: Uint8Array, name: CallName | null): void {
    if (!isTextSignable(call, name)) {
        throw new Ed25519TextSignatureError(
            `${name ? `${name.pallet}.${name.call}` : 'This call'} cannot be signed as text: ` +
                'its parameters would not be shown. Use a Substrate (sr25519) account for it.'
        );
    }
}
