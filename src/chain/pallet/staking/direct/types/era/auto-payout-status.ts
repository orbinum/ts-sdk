/**
 * Automatic reward payment, as `StakingModule.autoPayout` reads it. `paused`: governance
 * paused it, and rewards must be claimed by hand meanwhile. `queued`: closed eras
 * waiting to be paid, oldest first. `safeFrom`: older eras are within `ExpiryMargin`
 * eras of leaving staking's history, so the chain may drop them unpaid (`EraExpired`)
 * and their rewards are best claimed by hand. `paying`: the era being paid and its
 * progress in pages, its validators in payment order, and the next page to pay
 * (`validators[next.validator]`, page `next.page`).
 */
export interface AutoPayoutStatus {
    paused: boolean;
    queued: number[];
    safeFrom: number;
    paying: {
        era: number;
        pages: number;
        pagesDone: number;
        validators: string[];
        next: { validator: number; page: number };
    } | null;
}
