/** Throws, naming `where`, unless `value` is a positive u128 in planck. */
export function assertAmount(value: bigint, where: string): void {
    if (typeof value !== 'bigint' || value <= 0n || value >= 2n ** 128n) {
        throw new Error(`${where}: amount must be a positive u128 in planck`);
    }
}
