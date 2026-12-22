const MAX_TIMER_MS = 2_147_483_647;

/** A wait in milliseconds a timer honours: `fallback` when none is given, and a value that is not a finite non-negative number, or beyond what `setTimeout` keeps (it would fire at once), is refused. */
export function timeoutMs(value: number | undefined, fallback: number): number {
    if (value === undefined) return fallback;
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > MAX_TIMER_MS) {
        throw new RangeError(`timeoutMs: expected 0 to ${MAX_TIMER_MS} milliseconds`);
    }
    return value;
}
