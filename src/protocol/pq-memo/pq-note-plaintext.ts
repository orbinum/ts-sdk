/**
 * What a D6 memo carries of a note: value, asset and blinding (`0x` hex). The
 * owner does not travel: it is the payee's.
 */
export type PqNotePlaintext = {
    value: bigint;
    asset: number;
    blinding: string;
};
