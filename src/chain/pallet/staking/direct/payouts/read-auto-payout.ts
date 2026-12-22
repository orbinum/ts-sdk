import type { SubstrateClient } from '../../../../substrate/client';
import type { AutoPayoutStatus } from '../types';

/**
 * What the chain is paying on its own: the era being paid (pages paid so far: whole
 * validators before the cursor, then its page), the queued ones, and the pause.
 *
 * SAFETY: `substrate.unsafe` is polkadot-api's untyped API, which has no descriptors to
 * type it; the cast names the shape of the storage and constants of `AutoPayout` and
 * `Staking` the runtime's metadata declares, and an entry the runtime lacks throws when it
 * is read.
 */
type CurrentEra = {
    era: number;
    validators: { stash: string; pages: number }[];
    validator: number;
    page: number;
};

type AutoPayoutReads = {
    query: {
        AutoPayout: {
            Paused: { getValue(): Promise<boolean> };
            Queue: { getValue(): Promise<number[]> };
            Current: { getValue(): Promise<CurrentEra | undefined> };
        };
        Staking: { CurrentEra: { getValue(): Promise<number | undefined> } };
    };
    constants: {
        AutoPayout: { ExpiryMargin(): Promise<number> };
        Staking: { HistoryDepth(): Promise<number> };
    };
};

const pagesDone = (current: CurrentEra): number =>
    current.validators.slice(0, current.validator).reduce((sum, v) => sum + v.pages, 0) +
    current.page;

export async function readAutoPayout(substrate: SubstrateClient): Promise<AutoPayoutStatus> {
    const { query, constants } = substrate.unsafe as unknown as AutoPayoutReads;
    const { AutoPayout } = query;
    const [paused, queued, current, planned, depth, margin] = await Promise.all([
        AutoPayout.Paused.getValue(),
        AutoPayout.Queue.getValue(),
        AutoPayout.Current.getValue(),
        query.Staking.CurrentEra.getValue(),
        constants.Staking.HistoryDepth(),
        constants.AutoPayout.ExpiryMargin(),
    ]);
    return {
        paused,
        queued: [...queued],
        safeFrom: planned === undefined ? 0 : Math.max(0, planned - depth) + margin,
        paying: current
            ? {
                  era: current.era,
                  pages: current.validators.reduce((sum, v) => sum + v.pages, 0),
                  pagesDone: pagesDone(current),
                  validators: current.validators.map((v) => v.stash),
                  next: { validator: current.validator, page: current.page },
              }
            : null,
    };
}
