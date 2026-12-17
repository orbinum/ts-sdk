import type { IsmpRequestEvent } from './outbound';
import type {
    RequestHandledEvent,
    StateCommitmentVetoedEvent,
    StateMachineUpdatedEvent,
    TimeoutHandledEvent,
} from './protocol';

/**
 * The `ismp` protocol-pallet events modelled here, deliberately not all:
 * `ConsensusClientCreated`, `ConsensusClientFrozen` and `Errors` (consensus-client
 * lifecycle, which the `ismp_*` RPCs answer better), `RelayerFeeWithdrawn` (only the
 * coprocessor triggers it) and `Response` (never deposited by `pallet-ismp`) are read
 * raw.
 */
export type IsmpEvent =
    | { type: 'Request'; data: IsmpRequestEvent }
    | { type: 'StateMachineUpdated'; data: StateMachineUpdatedEvent }
    | { type: 'StateCommitmentVetoed'; data: StateCommitmentVetoedEvent }
    | { type: 'PostRequestHandled'; data: RequestHandledEvent }
    | { type: 'GetRequestHandled'; data: RequestHandledEvent }
    | { type: 'PostRequestTimeoutHandled'; data: TimeoutHandledEvent }
    | { type: 'GetRequestTimeoutHandled'; data: TimeoutHandledEvent };
