import type { PrivateCallRequest } from '../private-call';
import type { PrivateStakingAction } from '../private-staking';

/** The runtime's `BoundAction`: what a bound spend hands its value to. */
export type BoundAction =
    | { type: 'PrivateStaking'; value: PrivateStakingAction }
    | { type: 'PrivateCall'; value: PrivateCallRequest };
