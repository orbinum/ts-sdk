/**
 * A polkadot-api `dispatchError` as text: `Module(Pallet.Error)` for a pallet error,
 * the error name being what a wallet classifies on, else the variant and its JSON.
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
