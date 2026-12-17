import { PERBILL } from '../../constants';
import type { ValidatorPrefs } from '../../types';

/** `staking.validate`'s prefs: a commission of 0 to 1e9 `Perbill` parts and a `blocked` flag. */
export function validateCallArgs(prefs: ValidatorPrefs) {
    if (typeof prefs?.blocked !== 'boolean') throw new Error('validate.blocked: not a boolean');
    if (!Number.isInteger(prefs.commission) || prefs.commission < 0 || prefs.commission > PERBILL) {
        throw new Error('validate.commission: Perbill parts must be an integer from 0 to 1e9');
    }
    return { prefs: { commission: prefs.commission, blocked: prefs.blocked } };
}
