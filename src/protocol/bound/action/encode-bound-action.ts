import { fromHex } from '../../../foundation/encoding';
import type { BoundAction } from './bound-action';
import { boundActionCodec } from './bound-action-codec';
import { withFieldNames } from './with-field-names';

/** The action's SCALE encoding, what a bound spend's proof binds, built from raw bytes (the codec mis-encodes hex). */
export function encodeBoundAction(action: BoundAction): Uint8Array {
    return boundActionCodec.enc(withFieldNames(action, (bytes) => bytes, fromHex) as never);
}
