import { concatBytes } from '@noble/hashes/utils.js';
import { abiWord } from './abi-word';

/**
 * ABI `bytes` of `raw`: a length word, then the payload right-padded to a 32-byte
 * multiple. Whether a field is text or hex is the field's to say (`textBytes`,
 * `hexBytes`), never guessed from the string.
 */
export function dynBytes(raw: Uint8Array): Uint8Array {
    const padded = new Uint8Array(Math.ceil(raw.length / 32) * 32);
    padded.set(raw);
    return concatBytes(abiWord(raw.length), padded);
}
