import { concatBytes } from '@noble/hashes/utils.js';
import { bigintTo32Be } from '../../../../foundation';
import type { AbiParam } from './abi-param';

const padTo32Multiple = (data: Uint8Array): Uint8Array => {
    const rem = data.length % 32;
    if (rem === 0) return data;
    const padded = new Uint8Array(data.length + (32 - rem));
    padded.set(data);
    return padded;
};

/** A dynamic parameter as its tail: the length word, then the content padded to whole words. */
export function encodeDynamicParam(param: AbiParam): Uint8Array {
    switch (param.type) {
        case 'bytes': {
            const data = param.value;
            return concatBytes(bigintTo32Be(BigInt(data.length)), padTo32Multiple(data));
        }
        default:
            throw new Error(
                `encodeDynamic: not a dynamic ABI type: ${(param as { type: string }).type}`
            );
    }
}
