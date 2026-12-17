import { compactBn } from '@polkadot-api/substrate-bindings';
import { MAX_LISTED_ACCOUNTS } from '../max-listed-accounts';
import { compactLength, SCALE_SIZE } from '../scale';
import { accountText } from './account-text';
import type { Line } from './line';

/** A SCALE `Vec<AccountId32>` as one `label` line each, or null past `MAX_LISTED_ACCOUNTS` or the bytes. */
export function accountLines(label: string, args: Uint8Array): Line[] | null {
    const count = compactBn.dec(args);
    const start = compactLength(args);
    if (
        count > BigInt(MAX_LISTED_ACCOUNTS) ||
        start + Number(count) * SCALE_SIZE.ACCOUNT_ID > args.length
    ) {
        return null;
    }
    return Array.from({ length: Number(count) }, (_, i): Line => [
        label,
        accountText(args, start + i * SCALE_SIZE.ACCOUNT_ID),
    ]);
}
