import { u32 } from '@polkadot-api/substrate-bindings';
import { accountText, perbillText } from '../fields';
import type { Line } from '../fields';
import { SCALE_SIZE } from '../scale';
import { poolLine } from './pool-line';

const { ACCOUNT_ID, U32 } = SCALE_SIZE;

const commissionClaimPermission = (bytes: Uint8Array): string | null => {
    if (bytes.length === 1 && bytes[0] === 0) return 'root only';
    if (bytes.length === 2 && bytes[0] === 1 && bytes[1] === 0) return 'permissionless';
    if (bytes.length === 2 + ACCOUNT_ID && bytes[0] === 1 && bytes[1] === 1) {
        return accountText(bytes, 2);
    }
    return null;
};

/**
 * The commission calls of a pool's root, after the `u32` pool id; null for bytes that
 * are not exactly the call. `set_commission` takes `Option<(Perbill, AccountId32)>`:
 * the rate and its payee, who receives every later claim, or `none`;
 * `set_commission_change_rate` a `Perbill` then a `u32` block count;
 * `set_commission_claim_permission` who may claim besides the root
 * (`Option<CommissionClaimPermission>`).
 */
export function commissionDetails(args: Uint8Array, fn: string): Line[] | null {
    const pool = poolLine(args);
    const rest = args.slice(U32);
    switch (fn) {
        case 'set_commission': {
            if (rest.length === 1 && rest[0] === 0) return [pool, ['commission', 'none']];
            const rate =
                rest.length === 1 + U32 + ACCOUNT_ID && rest[0] === 1
                    ? perbillText(rest.slice(1))
                    : null;
            return rate === null
                ? null
                : [pool, ['commission', rate], ['payee', accountText(rest, 1 + U32)]];
        }
        case 'set_commission_max': {
            const max = rest.length === U32 ? perbillText(rest) : null;
            return max === null ? null : [pool, ['max commission', max]];
        }
        case 'set_commission_change_rate': {
            const maxIncrease = rest.length === 2 * U32 ? perbillText(rest) : null;
            return maxIncrease === null
                ? null
                : [
                      pool,
                      ['max increase', maxIncrease],
                      ['min delay', `${u32.dec(rest.slice(U32))} blocks`],
                  ];
        }
        case 'claim_commission':
            return rest.length === 0 ? [pool] : null;
        case 'set_commission_claim_permission': {
            const permission = commissionClaimPermission(rest);
            return permission === null ? null : [pool, ['permission', permission]];
        }
        default:
            return null;
    }
}
