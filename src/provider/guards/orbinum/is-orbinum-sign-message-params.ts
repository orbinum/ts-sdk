import type { OrbinumSignMessageParams } from '../../orbinum';
import { isRecord } from '../values';
import { isUtf8Within } from '../values';
import { MAX_SIGN_MESSAGE_BYTES } from '../limits';

export function isOrbinumSignMessageParams(value: unknown): value is OrbinumSignMessageParams {
    return isRecord(value) && isUtf8Within(value['message'], MAX_SIGN_MESSAGE_BYTES);
}
