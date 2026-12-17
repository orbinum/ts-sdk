import type { OrbinumTransferParams } from '../../orbinum';
import { isEvmAddressShape } from '../values';
import { isPlanckString } from '../values';
import { isRecord } from '../values';
import { isSs58Shape } from '../values';

export function isOrbinumTransferParams(value: unknown): value is OrbinumTransferParams {
    return (
        isRecord(value) &&
        (isSs58Shape(value['to']) || isEvmAddressShape(value['to'])) &&
        isPlanckString(value['value']) &&
        value['value'] !== '0'
    );
}
