import { formatBalance } from './format-balance';

/** An ORB amount (18 decimals) for people, with at most `precision` fraction digits. */
export function formatORB(raw: string | bigint | number | null | undefined, precision = 6): string {
    return formatBalance(raw, { decimals: 18, symbol: 'ORB', showSymbol: true, precision });
}
