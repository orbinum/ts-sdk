import { bigintTo32Be, toHex } from '../../../../foundation';

/**
 * A uint256 argument as one 32-byte ABI word (64 hex, no `0x`). A value outside
 * `[0, 2^256)` throws instead of shifting every later argument of the calldata.
 */
export function encodeAbiUint256(value: bigint): string {
    if (typeof value !== 'bigint') throw new TypeError('encodeAbiUint256: value must be a bigint');
    return toHex(bigintTo32Be(value)).slice(2);
}
