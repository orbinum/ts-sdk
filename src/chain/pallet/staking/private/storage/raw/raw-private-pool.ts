import type { RawWindDown } from './raw-wind-down';

/** A pool's private side as `PrivateStaking.Pools` stores it. */
export type RawPrivatePool = {
    asset_id: number;
    enabled: boolean;
    supply: bigint | number | string;
    compounded_era?: number;
    wind_down?: RawWindDown;
};
