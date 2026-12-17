import type { HexString } from '../../values';

/**
 * Where an account receives private payments: its `orbpq1` address and the bundle (`0x` hex) that
 * hashes to it, which a payer needs (`orbinum_privateTransfer` takes both), and the same pair as the
 * `orbpay1:` request it shares.
 */
export interface OrbinumPrivacyAddress {
    address: string;
    bundle: HexString;
    request: string;
}
