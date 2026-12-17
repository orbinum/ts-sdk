import type { MessageFeeUpdatedEvent, OutboundPauseSetEvent } from './admin';
import type {
    GetResponseReceivedEvent,
    MessageReceivedEvent,
    MessageRejectedEvent,
    SourceChangedEvent,
} from './inbound';
import type {
    DeliveryConfirmedEvent,
    RequestDispatchedEvent,
    RequestTimedOutEvent,
} from './outbound';

/** Every `ismpMessaging` event the pallet emits, as a discriminated union. */
export type IsmpMessagingEvent =
    | { type: 'RequestDispatched'; data: RequestDispatchedEvent }
    | { type: 'MessageReceived'; data: MessageReceivedEvent }
    | { type: 'MessageRejected'; data: MessageRejectedEvent }
    | { type: 'GetResponseReceived'; data: GetResponseReceivedEvent }
    | { type: 'RequestTimedOut'; data: RequestTimedOutEvent }
    | { type: 'SourceAccepted'; data: SourceChangedEvent }
    | { type: 'SourceRemoved'; data: SourceChangedEvent }
    | { type: 'DeliveryConfirmed'; data: DeliveryConfirmedEvent }
    | { type: 'OutboundPauseSet'; data: OutboundPauseSetEvent }
    | { type: 'MessageFeeUpdated'; data: MessageFeeUpdatedEvent };
