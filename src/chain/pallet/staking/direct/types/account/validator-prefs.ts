/** A validator's preferences: commission in `Perbill` parts, and whether it refuses new nominations. */
export interface ValidatorPrefs {
    commission: number;
    blocked: boolean;
}
