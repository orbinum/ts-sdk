/**
 * Byte sizes the summary reads by: `ARGS`, the pallet and call indices a call's
 * arguments start after; an `ACCOUNT_ID`; a `U32`; a `U128`.
 */
export const SCALE_SIZE = {
    ARGS: 2,
    ACCOUNT_ID: 32,
    U32: 4,
    U128: 16,
} as const;
