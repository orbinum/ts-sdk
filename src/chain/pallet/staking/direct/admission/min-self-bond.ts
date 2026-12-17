import { OPEN_MODE_MIN_SELF_BOND } from '../constants';
import type { Admission } from '../types';

/**
 * The self-bond a candidate needs: `MinValidatorBond`, never below the open floor while
 * open. Pass `admission.openFloor`; the default is the production floor.
 */
export function minSelfBond(
    mode: Admission['mode'],
    minValidatorBond: bigint,
    openFloor: bigint = OPEN_MODE_MIN_SELF_BOND
): bigint {
    return mode === 'Open' && minValidatorBond < openFloor ? openFloor : minValidatorBond;
}
