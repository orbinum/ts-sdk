import type { OrbinumRequestPermissionsParams } from '../../orbinum';
import { isRecord } from '../values';

export function isOrbinumRequestPermissionsParams(
    value: unknown
): value is OrbinumRequestPermissionsParams {
    return isRecord(value) && value['privacy'] === true;
}
