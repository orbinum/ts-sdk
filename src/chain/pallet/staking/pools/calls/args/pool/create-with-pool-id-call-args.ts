import type { CreatePoolParams } from '../../../types';
import { poolIdArg } from '../shared';
import { createCallArgs } from './create-call-args';

/** `create_with_pool_id`: a pool under an id freed by a destroyed pool (at most `LastPoolId`). */
export function createWithPoolIdCallArgs(params: CreatePoolParams, id: number) {
    return {
        ...createCallArgs(params),
        pool_id: poolIdArg(id, 'createWithPoolId'),
    };
}
