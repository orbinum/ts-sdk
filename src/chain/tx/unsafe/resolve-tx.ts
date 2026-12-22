/**
 * The untyped tx entry for `pallet.call`. Throws naming what the runtime metadata lacks.
 *
 * SAFETY: `unsafe` is polkadot-api's untyped API, whose `tx` holds one record of calls per
 * pallet the runtime declares; an absent pallet or call reads as undefined and throws
 * naming it.
 */
export function resolveTx(unsafe: unknown, pallet: string, call: string): unknown {
    const u = unsafe as { tx?: Record<string, Record<string, unknown> | undefined> };
    const p = u.tx?.[pallet];
    if (p === undefined) throw new Error(`Pallet "${pallet}" not found in runtime metadata`);
    const entry = p[call];
    if (entry === undefined)
        throw new Error(`Call "${pallet}.${call}" not found in runtime metadata`);
    return entry;
}
