import { privateCallRequestFields } from '../private-call';
import { privateStakingFields } from '../private-staking';
import type { BoundAction } from './bound-action';
import { checkBoundAction } from './check-bound-action';

/**
 * The action checked and with the runtime's field names: `key` renders the fixed-size
 * byte arrays (keys, a call digest) and `address` the 20-byte step targets of a private
 * call.
 */
export function withFieldNames<K, A>(
    action: BoundAction,
    key: (bytes: Uint8Array) => K,
    address: (hex: string) => A
) {
    checkBoundAction(action);
    return action.type === 'PrivateCall'
        ? {
              type: 'PrivateCall' as const,
              value: privateCallRequestFields(action.value, key, address),
          }
        : { type: 'PrivateStaking' as const, value: privateStakingFields(action.value, key) };
}
