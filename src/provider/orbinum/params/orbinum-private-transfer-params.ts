import type { HexString, PlanckString } from '../../values';

/**
 * `orbinum_privateTransfer`: a private payment of `value` (more than zero) to the recipient's
 * `orbpq1` address `to`, from the account's shielded balance. `bundle` is the payee's key bundle
 * (`0x` hex), the one the address commits to: an address is a hash and cannot be paid without it.
 * The wallet refuses a bundle that does not hash to the address, so a page cannot redirect a
 * payment shown under one address to another key. A dapp gets both from its payee's `orbpay1:`
 * request (`decodePqPaymentRequest`) or `orbinum_privacyAddress`. Nothing on chain links the
 * payment to the payer, and the recipient learns nothing about who paid; the dapp gets a payment
 * proof instead. Any origin may ask, connected or not.
 */
export interface OrbinumPrivateTransferParams {
    to: string;
    bundle: HexString;
    value: PlanckString;
}
