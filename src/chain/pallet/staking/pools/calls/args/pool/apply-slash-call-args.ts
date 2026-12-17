import { toSs58 } from '../../../../../shared';

/** `apply_slash`'s argument: the member. */
export function applySlashCallArgs(member: string) {
    return { member_account: toSs58(member, 'applySlash.member') };
}
