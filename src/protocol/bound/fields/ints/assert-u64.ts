import { U64_MAX } from './u64-max';

/** Throws unless `value` is a `u64`. */
export function assertU64(value: bigint, where: string): void {
    if (typeof value !== 'bigint' || value < 0n || value > U64_MAX) {
        throw new Error(`${where}: expected a uint64, got ${value}`);
    }
}
