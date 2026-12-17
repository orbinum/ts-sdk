import type { PrivatePool } from '../types';
import type { RawPrivatePool } from './raw';

/** A stored pool's private side, typed. */
export function toPrivatePool(poolId: number, raw: RawPrivatePool): PrivatePool {
    const w = raw.wind_down;
    return {
        poolId,
        assetId: raw.asset_id,
        enabled: raw.enabled,
        supply: BigInt(raw.supply),
        compoundedEra: raw.compounded_era ?? null,
        windDown: w
            ? {
                  value: BigInt(w.value),
                  liquid: BigInt(w.liquid),
                  unlockEra: w.unlock_era,
                  withdrawn: w.withdrawn,
              }
            : null,
    };
}
