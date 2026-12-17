import type { StateMachineId } from '../identity';

/**
 * `PostRequestTimeoutHandled` / `GetRequestTimeoutHandled` (`TimeoutHandled`): a
 * timeout proven and handled, on the chain that sent the request. It carries chains
 * instead of a relayer, as `source`/`dest`.
 */
export type TimeoutHandledEvent = {
    commitment: string;
    source: StateMachineId;
    dest: StateMachineId;
};
