import { KOALA_BEAR_P } from './koala-bear-p';

/** The sum of two canonical KoalaBear elements (`0 <= x < p`, as plain numbers), reduced mod p. */
export const kbAdd = (a: number, b: number): number => (a + b) % KOALA_BEAR_P;
