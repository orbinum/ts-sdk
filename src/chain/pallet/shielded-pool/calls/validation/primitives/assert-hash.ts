import { isHexOfLength } from '../../../../../../foundation';

/** A `Hash` argument (a 48-byte digest): `0x`-prefixed, exactly 48 bytes of hex. */
export function assertHash(value: string, field: string): void {
    if (!isHexOfLength(value, 48)) {
        throw new Error(`${field}: expected a 0x-prefixed 48-byte hex string`);
    }
}
