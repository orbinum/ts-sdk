import { u32 } from '@polkadot-api/substrate-bindings';
import { formatPercent } from '../format';
import { PERBILL_MAX } from './perbill-max';

/** A SCALE `Perbill` (`u32`, not compact) as a percentage; null past 100%, as the runtime refuses it. */
export function perbillText(bytes: Uint8Array): string | null {
    const parts = u32.dec(bytes);
    return parts > PERBILL_MAX ? null : formatPercent(parts);
}
