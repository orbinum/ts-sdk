import type { CallMetadata } from './call-metadata';
import type { CallName } from './call-name';

/** The pallet at `call[0]` and its call variant at `call[1]`; `null` if either is unknown. */
export function callNameIn(metadata: CallMetadata, call: Uint8Array): CallName | null {
    const pallet = metadata.pallets.find((p) => p.index === call[0]);
    const calls = pallet?.calls && metadata.lookup[pallet.calls.type]?.def;
    if (!pallet || calls?.tag !== 'variant') return null;
    const variant = calls.value.find((v) => v.index === call[1]);
    return variant ? { pallet: pallet.name, call: variant.name } : null;
}
