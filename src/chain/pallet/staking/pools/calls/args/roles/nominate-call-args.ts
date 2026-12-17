import { accountList } from '../../../../../shared';
import { MAX_NOMINATIONS } from '../../../../direct/constants';
import { poolIdArg } from '../shared';

/** `nominate`'s arguments: the pool and its validators, distinct, at most `MAX_NOMINATIONS`. */
export function nominateCallArgs(id: number, validators: string[]) {
    return {
        pool_id: poolIdArg(id, 'nominate'),
        validators: accountList(validators, MAX_NOMINATIONS, 'nominate.validators'),
    };
}
