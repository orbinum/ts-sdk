import { formatUnits } from './format-units';

/** `amount` in ORB: the whole part, then the fraction without trailing zeros. */
export function formatOrb(amount: bigint): string {
    return `${formatUnits(amount)} ORB`;
}
