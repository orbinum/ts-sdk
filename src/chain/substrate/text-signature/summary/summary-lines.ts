import type { CallName } from '../call-name';
import { callDetails } from './details';
import { formatOrb } from './format';
import { textExpiry } from './text-expiry';

/**
 * The `action:` value and the lines under it: the call's lines, then `expires:` from
 * `era` (the payload's `CheckMortality` bytes), the payload's `nonce`, then a non-zero
 * tip. `name` is `null` for bytes that are no call. A call that is not text-signable
 * still renders its name, as the runtime does.
 */
export function summaryLines(
    call: Uint8Array,
    name: CallName | null,
    tip: bigint,
    era: Uint8Array,
    nonce: bigint
): string {
    if (!name) return 'unknown';
    const lines = callDetails(call, name) ?? [];
    const expires = textExpiry(era);
    if (expires !== null) {
        lines.push(['expires', expires], ['nonce', String(nonce)]);
        if (tip !== 0n) lines.push(['tip', formatOrb(tip)]);
    }
    return [`${name.pallet}.${name.call}`, ...lines.map(([k, v]) => `${k}: ${v}`)].join('\n');
}
