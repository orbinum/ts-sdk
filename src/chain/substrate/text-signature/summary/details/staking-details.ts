import { compactBn, u32 } from '@polkadot-api/substrate-bindings';
import { accountLines, accountText, PERBILL_MAX, withLine } from '../fields';
import type { Line } from '../fields';
import { formatOrb, formatPercent } from '../format';
import { compactLength, SCALE_SIZE } from '../scale';

const { ACCOUNT_ID, U32 } = SCALE_SIZE;

const rewardsTo = (bytes: Uint8Array): string | null => {
    switch (bytes[0]) {
        case 0:
            return 'staked';
        case 1:
            return 'stash';
        case 2:
            return 'controller';
        case 3:
            return bytes.length >= 1 + ACCOUNT_ID ? accountText(bytes, 1) : null;
        case 4:
            return 'none';
        default:
            return null;
    }
};

/**
 * What the staking calls bond, pay to and back: the compact amount and the
 * `RewardDestination` of `bond` (null for a variant the runtime does not decode), the
 * amount of `bond_extra`/`unbond`/`rebond`, every `nominate` target and `kick`ed
 * nominator, the `validate` prefs (compact `Perbill`, then `blocked`), and the
 * validator, era and page of a payout. `chill` and `withdraw_unbonded` have nothing to
 * show. Null for any other call.
 */
export function stakingDetails(args: Uint8Array, fn: string): Line[] | null {
    const amount = (): Line => ['amount', formatOrb(compactBn.dec(args))];
    switch (fn) {
        case 'bond':
            return withLine([amount()], 'rewards to', rewardsTo(args.slice(compactLength(args))));
        case 'bond_extra':
        case 'unbond':
        case 'rebond':
            return [amount()];
        case 'set_payee':
            return withLine([], 'rewards to', rewardsTo(args));
        case 'nominate':
            return accountLines('validator', args);
        case 'kick':
            return accountLines('nominator', args);
        case 'validate': {
            const parts = compactBn.dec(args);
            if (parts > BigInt(PERBILL_MAX)) return null;
            const lines: Line[] = [['commission', formatPercent(Number(parts))]];
            if (args[compactLength(args)] === 1) lines.push(['blocked', 'yes']);
            return lines;
        }
        case 'payout_stakers':
        case 'payout_stakers_by_page': {
            const lines: Line[] = [
                ['validator', accountText(args)],
                ['era', String(u32.dec(args.slice(ACCOUNT_ID)))],
            ];
            if (fn === 'payout_stakers_by_page') {
                lines.push(['page', String(u32.dec(args.slice(ACCOUNT_ID + U32)))]);
            }
            return lines;
        }
        case 'chill':
        case 'withdraw_unbonded':
            return [];
        default:
            return null;
    }
}
