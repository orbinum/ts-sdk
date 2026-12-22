/**
 * A polkadot-api `dispatchError` as text: `Module(Pallet.Error)` for a pallet error,
 * the error name being what a wallet classifies on, else the variant and its JSON.
 *
 * SAFETY: a `Module` error's value is read only through optional chaining, so a value of
 * any other shape reads as undefined and the error falls through to its JSON form.
 */
export function formatDispatchError(err: { type: string; value: unknown }): string {
    if (err.type === 'Module') {
        const pallet = err.value as { type?: string; value?: { type?: string } } | undefined;
        if (pallet?.type) {
            const name = pallet.value?.type;
            return name ? `Module(${pallet.type}.${name})` : `Module(${pallet.type})`;
        }
    }
    try {
        const detail = JSON.stringify(err.value);
        return detail && detail !== 'null' ? `${err.type}(${detail})` : err.type;
    } catch {
        return err.type;
    }
}
