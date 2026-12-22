import type { OrbinumSignMessageParams } from '../../orbinum';
import { isRecord } from '../values';
import { isUtf8Within } from '../values';
import { MAX_SIGN_MESSAGE_BYTES } from '../limits';

/**
 * `orbinum_signMessage`'s params by shape: a record whose `message` is safe, well-formed
 * UTF-8 text of at most `MAX_SIGN_MESSAGE_BYTES`.
 */
export function isOrbinumSignMessageParams(value: unknown): value is OrbinumSignMessageParams {
    return isRecord(value) && isUtf8Within(value['message'], MAX_SIGN_MESSAGE_BYTES);
}
