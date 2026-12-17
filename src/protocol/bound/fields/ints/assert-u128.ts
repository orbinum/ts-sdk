import { U128_MAX } from './u128-max';

/** Throws, naming `where`, unless `value` is a bigint `u128`. */
export function assertU128(value: bigint, where: string): void {
    if (typeof value !== 'bigint' || value < 0n || value > U128_MAX) {
        throw new Error(`${where}: expected a uint128`);
    }
}
