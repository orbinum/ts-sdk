import type { HexString } from '../../values';
import { isEvmAddressShape, isHexData } from '../values';
import { isUtf8Within } from '../values';
import { MAX_SIGN_MESSAGE_BYTES } from '../limits';

/**
 * `personal_sign`'s params: `[message, address]`, or with the legacy third password
 * string some libraries still send, and nothing more. The message is usually hex of the
 * bytes to sign, but some libraries send the text itself; either is accepted here and
 * the wallet decodes hex before hashing. Either way it is at most
 * `MAX_SIGN_MESSAGE_BYTES` once decoded: hex of that many bytes, or text of that many
 * UTF-8 bytes.
 */
export function isPersonalSignParams(value: unknown): value is [string, HexString] {
    if (!Array.isArray(value) || value.length < 2 || value.length > 3) return false;
    if (!isEvmAddressShape(value[1])) return false;
    if (value.length === 3 && typeof value[2] !== 'string') return false;
    const message: unknown = value[0];
    if (isHexData(message, MAX_SIGN_MESSAGE_BYTES) && message !== '0x') return true;
    return isUtf8Within(message, MAX_SIGN_MESSAGE_BYTES);
}
