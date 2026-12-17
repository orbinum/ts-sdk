import { KOALA_BEAR_P } from './koala-bear-p';

/**
 * Arithmetic on canonical KoalaBear elements (`0 <= x < p`, as plain numbers). A product
 * reaches 2^62, past a double's 53 bits, so `kbMul` splits one factor into 15 and 16 bit
 * halves: every intermediate stays below 2^48 and the result is exact.
 */
const P = KOALA_BEAR_P;

export const kbAdd = (a: number, b: number): number => (a + b) % P;

export function kbMul(a: number, b: number): number {
    const high = ((Math.floor(a / 65536) * b) % P) * 65536;
    return (high + (a % 65536) * b) % P;
}
