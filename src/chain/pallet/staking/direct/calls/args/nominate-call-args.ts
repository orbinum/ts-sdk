import { accountList } from '../../../../shared';
import { MAX_NOMINATIONS } from '../../constants';

/** `nominate`'s targets: distinct accounts, at most `MAX_NOMINATIONS` (more could not be signed as text). */
export function nominateCallArgs(targets: string[]) {
    return { targets: accountList(targets, MAX_NOMINATIONS, 'nominate.targets') };
}
