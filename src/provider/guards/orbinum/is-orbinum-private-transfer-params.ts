import type { OrbinumPrivateTransferParams } from '../../orbinum';
import { isPlanckString, isPqBundleShape, isPrivacyAddressShape, isRecord } from '../values';

/** A private payment's params by shape: an `orbpq1` address, its bundle and a positive amount. */
export function isOrbinumPrivateTransferParams(
    value: unknown
): value is OrbinumPrivateTransferParams {
    return (
        isRecord(value) &&
        isPrivacyAddressShape(value['to']) &&
        isPqBundleShape(value['bundle']) &&
        isPlanckString(value['value']) &&
        value['value'] !== '0'
    );
}
