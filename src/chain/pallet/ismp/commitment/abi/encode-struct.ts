import { concatBytes } from '@noble/hashes/utils.js';
import { abiWord } from './abi-word';

type Field = { dynamic: false; value: bigint | number } | { dynamic: true; value: Uint8Array };

/**
 * `abi.encode(struct)`: each field inline in the head, or an offset into the tail. A
 * leading offset word to the tuple body is included, as `alloy`'s `abi_encode` renders
 * a top-level struct and, more to the point, as the pallet hashes it.
 */
export function encodeStruct(fields: Field[]): Uint8Array {
    let tailOffset = fields.length * 32;
    const heads: Uint8Array[] = [];
    const tails: Uint8Array[] = [];
    for (const f of fields) {
        if (f.dynamic) {
            heads.push(abiWord(tailOffset));
            tails.push(f.value);
            tailOffset += f.value.length;
        } else {
            heads.push(abiWord(f.value));
        }
    }
    return concatBytes(abiWord(32), ...heads, ...tails);
}
