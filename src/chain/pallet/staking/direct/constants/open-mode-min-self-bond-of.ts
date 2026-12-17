import { FAST_RUNTIME_OPEN_MODE_MIN_SELF_BOND } from './fast-runtime-open-mode-min-self-bond';
import { OPEN_MODE_MIN_SELF_BOND } from './open-mode-min-self-bond';

/** The open floor of the runtime named `specName`. */
export function openModeMinSelfBond(specName: string): bigint {
    return specName === 'orbinum-fast'
        ? FAST_RUNTIME_OPEN_MODE_MIN_SELF_BOND
        : OPEN_MODE_MIN_SELF_BOND;
}
