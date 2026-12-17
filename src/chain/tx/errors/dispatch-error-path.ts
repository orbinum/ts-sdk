/**
 * A DispatchError as its variant path: `Staking.NotStash` for a module error (the
 * `Module` wrapper skipped), `Token.FundsUnavailable`, `BadOrigin`. Takes PAPI's decoded
 * value, a bare variant name, or the `{ dispatch_error }` an event carries; null when
 * it is not a variant.
 */
export function dispatchErrorPath(value: unknown): string | null {
    let cur: unknown =
        value && typeof value === 'object' && 'dispatch_error' in value
            ? (value as { dispatch_error: unknown }).dispatch_error
            : value;
    const path: string[] = [];
    while (cur != null) {
        if (typeof cur === 'string') {
            path.push(cur);
            break;
        }
        const type = typeof cur === 'object' ? (cur as { type?: unknown }).type : undefined;
        if (typeof type !== 'string') break;
        path.push(type);
        cur = (cur as { value?: unknown }).value;
    }
    if (path[0] === 'Module' && path.length > 1) path.shift();
    return path.length ? path.join('.') : null;
}
