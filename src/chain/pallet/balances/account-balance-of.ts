import { assertU32 } from '../../../protocol/bound/fields/ints';
import { u128FromNode } from '../shared/answers';
import type { AccountBalance } from './account-balance';
import type { RawAccount } from './raw-account';

/** `raw` as an `AccountBalance`, each amount checked to be a u128 and the nonce a u32, so a faulty node is refused rather than shown: older runtimes name the frozen part `misc_frozen`. */
export function accountBalanceOf({ nonce, data }: RawAccount): AccountBalance {
    assertU32(nonce, 'balances.nonce');
    return {
        free: u128FromNode(data.free, 'balances.free'),
        reserved: u128FromNode(data.reserved, 'balances.reserved'),
        frozen: u128FromNode(data.frozen ?? data.misc_frozen ?? 0, 'balances.frozen'),
        nonce,
    };
}
