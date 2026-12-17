import { concatBytes } from '@noble/hashes/utils.js';
import { abiWord } from './abi-word';
import { dynBytes } from './dyn-bytes';
import { hexBytes } from './hex-bytes';

/** ABI `bytes[]` of `0x` hex items: a count word, one offset per element, then each element's `bytes`. */
export function dynBytesArray(items: string[]): Uint8Array {
    if (!Array.isArray(items)) throw new TypeError('ISMP request: keys must be an array');
    const encoded = items.map((item) => dynBytes(hexBytes(item)));
    let offset = items.length * 32;
    const heads = encoded.map((e) => {
        const head = abiWord(offset);
        offset += e.length;
        return head;
    });
    return concatBytes(abiWord(items.length), ...heads, ...encoded);
}
