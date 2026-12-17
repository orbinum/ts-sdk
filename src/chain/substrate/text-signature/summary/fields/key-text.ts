import { toHex } from '../../../../../foundation';
import { SCALE_SIZE } from '../scale';

/** The 32-byte public key at `at`, in full. */
export const keyText = (bytes: Uint8Array, at = 0) =>
    toHex(bytes.slice(at, at + SCALE_SIZE.ACCOUNT_ID));
