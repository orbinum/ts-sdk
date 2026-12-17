import type { HiddenOwner } from '../../fields';
import type { PrivateCallTerms } from './private-call-terms';

/**
 * A private call (`evm::private_call::Request`, `BoundAction::PrivateCall`): `call` is the
 * 48-byte call digest the spend's proof derives from the note's key, and each step's call
 * is made from its keyless account (`callAccountOf`); then everything the account holds
 * in ORB is minted as one note to `hidden`: what came back, or the whole spend when a
 * step fails or less than `minReturn` came back.
 */
export interface PrivateCallRequest extends PrivateCallTerms {
    call: Uint8Array;
    hidden: HiddenOwner;
}
