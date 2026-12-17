import { assertU32 } from '../../../../../shared';

/** A pool id, checked to be a u32 (`where.poolId` in errors). */
export function poolIdArg(id: number, where: string): number {
    assertU32(id, `${where}.poolId`);
    return id;
}
