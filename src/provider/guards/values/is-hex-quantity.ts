import type { HexString } from '../../values';

/**
 * An EIP-1474 quantity: `0x` hex with no leading zero (`0x0`, `0x1a`, `0xde0b6b3a7640000`),
 * at most 256 bits. `0x` alone and `0x0001` are not quantities: the spec forbids both,
 * and accepting them lets one amount travel under several spellings.
 */
export function isHexQuantity(value: unknown): value is HexString {
    return typeof value === 'string' && /^0x(0|[1-9a-fA-F][0-9a-fA-F]{0,63})$/.test(value);
}
