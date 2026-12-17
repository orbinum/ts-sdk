import type { PoolCommission } from '../../types';
import type { RawBondedPool } from '../raw';
import { optionalNumber } from './optional-number';

/** A stored pool commission, typed. */
export function toPoolCommission(raw: RawBondedPool['commission']): PoolCommission {
    const claim = raw.claim_permission;
    return {
        current: raw.current ? { rate: raw.current[0], payee: raw.current[1] } : null,
        max: optionalNumber(raw.max),
        changeRate: raw.change_rate
            ? {
                  maxIncrease: raw.change_rate.max_increase,
                  minDelay: raw.change_rate.min_delay,
              }
            : null,
        throttleFrom: optionalNumber(raw.throttle_from),
        claimPermission: !claim
            ? null
            : claim.type === 'Account'
              ? { type: 'Account', account: claim.value }
              : { type: 'Permissionless' },
    };
}
