import { bigintTo32Be } from '../../../../foundation';
import type { AbiParam } from './abi-param';

const bytes32Slot = (value: Uint8Array): Uint8Array => {
    if (value.length !== 32) {
        throw new Error(`encodeAbi: bytes32 needs 32 bytes, got ${value.length}`);
    }
    const slot = new Uint8Array(32);
    slot.set(value);
    return slot;
};

/**
 * A static parameter as its 32-byte head slot. A `bytes32` is never reshaped to fit:
 * truncating a longer value or zero-padding a shorter one both yield a well-formed
 * slot holding a DIFFERENT value, and these bytes become commitments and nullifiers,
 * where a changed value is not an error the chain reports but a note nobody can find
 * or spend.
 */
export function encodeStaticParam(param: AbiParam): Uint8Array {
    switch (param.type) {
        case 'uint': {
            return bigintTo32Be(param.value);
        }
        case 'bytes32': {
            return bytes32Slot(param.value);
        }
        default:
            throw new Error(
                `encodeStatic: not a static ABI type: ${(param as { type: string }).type}`
            );
    }
}
