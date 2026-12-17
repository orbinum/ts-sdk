import { accountList } from '../../../../shared';
import { MAX_NOMINATIONS } from '../../constants';

/** `kick`'s nominators: distinct accounts, at most `MAX_NOMINATIONS` per call (more could not be signed as text, `MAX_LISTED_ACCOUNTS`). */
export function kickCallArgs(who: string[]) {
    return { who: accountList(who, MAX_NOMINATIONS, 'kick.who') };
}
