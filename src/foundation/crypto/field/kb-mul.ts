import { KOALA_BEAR_P } from './koala-bear-p';

/**
 * The product of two canonical KoalaBear elements (`0 <= x < p`, as plain numbers), reduced
 * mod p. A product reaches 2^62, past a double's 53 bits, so one factor is split into 15 and
 * 16 bit halves: every intermediate stays below 2^48 and the result is exact.
 */
export function kbMul(a: number, b: number): number {
    const high = ((Math.floor(a / 65536) * b) % KOALA_BEAR_P) * 65536;
    return (high + (a % 65536) * b) % KOALA_BEAR_P;
}
