import { assertHiddenOwner, assertU128, assertU32 } from '../fields';
import type { PrivateStakingAction } from './private-staking-action';

/** Throws on what the runtime refuses of a `PrivateStaking` action. */
export function assertPrivateStakingAction(action: PrivateStakingAction, where: string): void {
    const type = action?.type;
    if (type !== 'Enter' && type !== 'Exit') throw new Error(`${where}: unknown action`);
    const { value } = action;
    assertU32(value.poolId, `${where}.poolId`);
    if (type === 'Enter') assertU128(action.value.minShares, `${where}.minShares`);
    else assertU128(action.value.minValue, `${where}.minValue`);
    assertHiddenOwner(value.hidden, `${where}.hidden`);
}
