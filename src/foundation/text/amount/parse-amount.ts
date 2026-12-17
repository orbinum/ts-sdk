import { MAX_AMOUNT_INPUT_LENGTH } from './max-amount-input-length';

const U128_MAX = (1n << 128n) - 1n;

/**
 * A human decimal amount in its smallest unit, or null when it is not a positive
 * amount: the gate every amount crosses before it reaches a spend.
 *
 * Excess fraction digits are truncated, never rounded, so a spend never moves more
 * than was typed. Validated by shape rather than through `Number`, which loses
 * precision past 2^53 (about 9 ORB at 18 decimals). Input past
 * `MAX_AMOUNT_INPUT_LENGTH` characters, a `decimals` that is not a small whole number,
 * and an amount past u128 (the runtime's balance type) answer null too, so pasted
 * megabytes cost nothing and no amount wraps on chain.
 */
export function parseAmount(input: string, decimals: number): bigint | null {
    if (typeof input !== 'string' || input.length > MAX_AMOUNT_INPUT_LENGTH) return null;
    if (!Number.isSafeInteger(decimals) || decimals < 0 || decimals > 38) return null;
    const trimmed = input.trim();
    if (!/^(?:\d+\.?\d*|\.\d+)$/.test(trimmed)) return null;
    const [intStr = '', fracStr = ''] = trimmed.split('.');
    const frac = fracStr.slice(0, decimals).padEnd(decimals, '0');
    const planck = BigInt(intStr || '0') * 10n ** BigInt(decimals) + BigInt(frac || '0');
    return planck > 0n && planck <= U128_MAX ? planck : null;
}
