/**
 * Whether a PAPI decoded call (`{ type: pallet, value: { type: call, value } }`) is, or
 * wraps, a spend, followed into wrapper calls (batch, proxy…) up to 16 levels deep.
 * Anything nested deeper answers true: a call too deep to inspect is refused rather
 * than signed unseen.
 *
 * SAFETY: `call` is checked to be a non-byte object first, and both fields are read through
 * optional chaining and compared to known strings, so any other shape compares unequal and
 * the walk goes on into its values.
 */
const PALLET = 'ShieldedPool';
const UNSIGNED_ONLY_CALLS: readonly unknown[] = ['private_transfer', 'unshield', 'bound_spend'];
const MAX_DEPTH = 16;

export function isOrWrapsUnsignedOnlyCall(call: unknown, depth = 0): boolean {
    if (depth > MAX_DEPTH) return true;
    if (call === null || typeof call !== 'object' || ArrayBuffer.isView(call)) {
        return false;
    }
    const c = call as { type?: unknown; value?: { type?: unknown } };
    if (c.type === PALLET && UNSIGNED_ONLY_CALLS.includes(c.value?.type)) return true;
    return Object.values(call).some((v) => isOrWrapsUnsignedOnlyCall(v, depth + 1));
}
