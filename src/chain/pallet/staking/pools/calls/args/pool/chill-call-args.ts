import { poolIdArg } from '../shared';

/** `chill`'s argument: the pool. */
export function chillCallArgs(id: number) {
    return { pool_id: poolIdArg(id, 'chill') };
}
