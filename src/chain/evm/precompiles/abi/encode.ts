import { concatBytes } from '@noble/hashes/utils.js';
import { bigintTo32Be } from '../../../../foundation';
import type { AbiParam } from './abi-param';
import { encodeDynamicParam } from './encode-dynamic-param';
import { encodeStaticParam } from './encode-static-param';

/**
 * A function call ABI-encoded: the 4-byte `selector` (hardcoded, not computed with
 * keccak here), then `params` in declaration order as Ethereum's standard static head
 * and dynamic tail.
 */
const STATIC_TYPES: readonly string[] = ['uint', 'bytes32'];

export function encode(selector: Uint8Array, ...params: AbiParam[]): Uint8Array {
    const heads: Uint8Array[] = [];
    const tails: Uint8Array[] = [];
    let tailOffset = params.length * 32;

    for (const param of params) {
        if (STATIC_TYPES.includes(param.type)) {
            heads.push(encodeStaticParam(param));
        } else {
            heads.push(bigintTo32Be(BigInt(tailOffset)));
            const tail = encodeDynamicParam(param);
            tails.push(tail);
            tailOffset += tail.length;
        }
    }

    return concatBytes(selector, ...heads, ...tails);
}
