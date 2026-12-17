import { U32_MAX } from './u32-max';

/** Throws, naming `where`, unless `value` is a `u32`. */
export function assertU32(value: number, where: string): void {
    if (!Number.isInteger(value) || value < 0 || value > U32_MAX) {
        throw new Error(`${where}: expected a u32`);
    }
}
