import type { OrbinumRequestPermissionsParams } from '../../orbinum';
import { isRecord } from '../values';

/** `orbinum_requestPermissions`'s params by shape: a record whose `privacy` is `true`. */
export function isOrbinumRequestPermissionsParams(
    value: unknown
): value is OrbinumRequestPermissionsParams {
    return isRecord(value) && value['privacy'] === true;
}
