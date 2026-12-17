import { compactBn, u128 } from '@polkadot-api/substrate-bindings';
import { decodePoolProfile } from '../../../../pallet/staking/pools/metadata';
import { accountLines, accountText, withLine } from '../fields';
import type { Line } from '../fields';
import { formatOrb, formatUnits } from '../format';
import { byteVec, compactLength, SCALE_SIZE } from '../scale';
import { commissionDetails } from './commission-details';
import { memberLine } from './member-line';
import { poolLine } from './pool-line';

const { ACCOUNT_ID, U32, U128 } = SCALE_SIZE;

const POOL_STATES = ['open', 'blocked', 'destroying'];
const CLAIM_PERMISSIONS = [
    'permissioned',
    'permissionless compound',
    'permissionless withdraw',
    'permissionless all',
];

const bondExtra = (bytes: Uint8Array): string | null => {
    switch (bytes[0]) {
        case 0:
            return formatOrb(u128.dec(bytes.slice(1, 1 + U128)));
        case 1:
            return 'rewards';
        default:
            return null;
    }
};

const roleLines = (bytes: Uint8Array): Line[] | null => {
    const lines: Line[] = [];
    let at = 0;
    for (const role of ['root', 'nominator', 'bouncer']) {
        const op = bytes[at];
        if (op === 0 || op === 2) {
            lines.push([role, op === 0 ? 'keep' : 'remove']);
            at += 1;
        } else if (op === 1 && at + 1 + ACCOUNT_ID <= bytes.length) {
            lines.push([role, accountText(bytes, at + 1)]);
            at += 1 + ACCOUNT_ID;
        } else {
            return null;
        }
    }
    return at === bytes.length ? lines : null;
};

/**
 * The nomination pool calls a text signature may authorise: the member calls (join,
 * bond more, claim, leave) and the operator calls that bond, nominate, set the pool's
 * state or manage its commission (`commissionDetails`), the root's role changes (each
 * of root, nominator and bouncer a `ConfigOp`: `keep`, `remove` or the account) and
 * metadata in the runtime's profile rule (`decodePoolProfile`: the name and link shown
 * as written, the runtime taking only ASCII letters and digits for a name and a plain
 * `https` link). A bond adds an amount from the free balance or `rewards`; `unbond`
 * shows points, not ORB (a pool's points track its balance 1:1 until a slash);
 * `create_with_pool_id` takes a dissolved pool's id again. Pool ids are `u32`; amounts
 * after an account are compact, as staking's.
 */
export function poolsDetails(args: Uint8Array, fn: string): Line[] | null {
    switch (fn) {
        case 'join': {
            const amount = formatOrb(compactBn.dec(args));
            return [poolLine(args.slice(compactLength(args))), ['amount', amount]];
        }
        case 'bond_extra':
            return withLine([], 'amount', bondExtra(args));
        case 'bond_extra_other':
            return withLine([memberLine(args)], 'amount', bondExtra(args.slice(ACCOUNT_ID)));
        case 'claim_payout':
            return [];
        case 'claim_payout_other':
        case 'withdraw_unbonded':
            return [memberLine(args)];
        case 'unbond':
            return [
                memberLine(args),
                ['points', formatUnits(compactBn.dec(args.slice(ACCOUNT_ID)))],
            ];
        case 'pool_withdraw_unbonded':
        case 'chill':
            return [poolLine(args)];
        case 'create': {
            const at = compactLength(args);
            return [
                ['amount', formatOrb(compactBn.dec(args))],
                ['root', accountText(args, at)],
                ['nominator', accountText(args, at + ACCOUNT_ID)],
                ['bouncer', accountText(args, at + 2 * ACCOUNT_ID)],
            ];
        }
        case 'create_with_pool_id': {
            const at = compactLength(args);
            return [
                poolLine(args.slice(at + 3 * ACCOUNT_ID)),
                ['amount', formatOrb(compactBn.dec(args))],
                ['root', accountText(args, at)],
                ['nominator', accountText(args, at + ACCOUNT_ID)],
                ['bouncer', accountText(args, at + 2 * ACCOUNT_ID)],
            ];
        }
        case 'set_metadata': {
            const profile = decodePoolProfile(byteVec(args.slice(U32)));
            if (!profile) return null;
            const lines: Line[] = [poolLine(args), ['name', profile.name || 'none']];
            if (profile.url) lines.push(['link', profile.url]);
            return lines;
        }
        case 'adjust_pool_deposit':
            return [poolLine(args)];
        case 'apply_slash':
            return [memberLine(args)];
        case 'nominate': {
            const validators = accountLines('validator', args.slice(U32));
            return validators && [poolLine(args), ...validators];
        }
        case 'set_state':
            return withLine([poolLine(args)], 'state', POOL_STATES[args[U32] ?? -1]);
        case 'set_claim_permission':
            return withLine([], 'permission', CLAIM_PERMISSIONS[args[0] ?? -1]);
        case 'update_roles': {
            const roles = roleLines(args.slice(U32));
            return roles && [poolLine(args), ...roles];
        }
        default:
            return args.length >= U32 ? commissionDetails(args, fn) : null;
    }
}
