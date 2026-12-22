import type { OrbinumTransferParams } from '../../orbinum';
import { isEvmAddressShape } from '../values';
import { isPlanckString } from '../values';
import { isRecord } from '../values';
import { isSs58Shape } from '../values';

/**
 * `orbinum_transfer`'s params by shape: a `to` that is an SS58 account or a `0x` EVM
 * address, and a `value` that is a positive planck amount.
 */
export function isOrbinumTransferParams(value: unknown): value is OrbinumTransferParams {
    return (
        isRecord(value) &&
        (isSs58Shape(value['to']) || isEvmAddressShape(value['to'])) &&
        isPlanckString(value['value']) &&
        value['value'] !== '0'
    );
}
