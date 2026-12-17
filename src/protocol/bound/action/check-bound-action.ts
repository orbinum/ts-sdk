import { assertBoundAction } from './assert-bound-action';
import type { BoundAction } from './bound-action';

/** `assertBoundAction`, returning the action. */
export function checkBoundAction(action: BoundAction, where = 'BoundAction'): BoundAction {
    assertBoundAction(action, where);
    return action;
}
