/** An optional storage number as `number | null`. */
export const optionalNumber = (v: number | undefined): number | null =>
    v === undefined ? null : v;
