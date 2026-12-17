/**
 * `DeliveryConfirmed { commitment, relayer, height }`: a POST this chain dispatched is
 * proven delivered, its only witness to that (`PostRequestHandled` fires on the
 * destination, and upstream #840 removed `PostResponse`): a GET reads the destination's
 * `RequestReceipts` entry and verifies it against a state proof. The receipt read is the
 * COPROCESSOR's, so this proves Hyperbridge accepted and forwarded the message, not its
 * execution on the final chain. `commitment` is the POST's, not the proving GET's: it
 * joins this to the `RequestDispatched` it closes out. `relayer` is opaque bytes as
 * `RequestHandledEvent.relayer`, not necessarily an account; `height` is the REMOTE
 * height the receipt was proven at.
 */
export type DeliveryConfirmedEvent = {
    commitment: string;
    relayer: string;
    height: bigint;
};
