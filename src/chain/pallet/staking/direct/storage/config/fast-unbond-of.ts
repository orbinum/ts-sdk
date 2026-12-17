/**
 * The unbonding the runtime works out each era (`EraPruning.FastUnbond`): short only
 * once no era a slash can still reach had nominators slashable. A value worked out for
 * another era or bonding duration reads as the full bonding duration.
 */
export function fastUnbondOf(
    cached: readonly [number, number, number] | undefined,
    activeEra: number,
    bonding: number
): number {
    return cached && cached[0] === activeEra && cached[1] === bonding ? cached[2] : bonding;
}
