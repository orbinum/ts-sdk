import { U128_MAX } from './u128-max';

/** Throws, naming `where`, unless `value` is a bigint `u128` above zero. */
export function assertPositiveU128(value: bigint, where: string): void {
    if (typeof value !== 'bigint' || value <= 0n || value > U128_MAX) {
        throw new Error(`${where}: expected a positive uint128`);
    }
}
