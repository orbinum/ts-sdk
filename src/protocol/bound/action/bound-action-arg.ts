import { toHex } from '../../../foundation/encoding';
import type { BoundAction } from './bound-action';
import { withFieldNames } from './with-field-names';

/** The action as a call argument: PAPI takes a fixed-size byte array as hex and a `Vec<u8>` as bytes. */
export function boundActionArg(action: BoundAction) {
    return withFieldNames(action, toHex, (hex) => hex);
}
