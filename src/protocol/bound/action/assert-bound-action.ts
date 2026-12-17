import { assertPrivateCallRequest } from '../private-call';
import { assertPrivateStakingAction } from '../private-staking';
import type { BoundAction } from './bound-action';

/**
 * Throws on what the runtime refuses of `action`. `amount`, when given, is what the
 * spend pays the executor (a private call's account): the steps may send no more.
 */
export function assertBoundAction(action: BoundAction, where: string, amount?: bigint): void {
    switch (action?.type) {
        case 'PrivateStaking':
            return assertPrivateStakingAction(action.value, where);
        case 'PrivateCall':
            return assertPrivateCallRequest(action.value, where, amount);
        default:
            throw new Error(`${where}: unknown action`);
    }
}
