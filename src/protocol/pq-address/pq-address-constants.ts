/**
 * The `orbpq1` address (D10, `orbinum-keys::address`): bech32m with prefix `orbpq`, over
 * `version ‖ SHA3-256(len(label) ‖ label ‖ bundle)`; the bundle is `version ‖ owner (48)
 * ‖ X-Wing key (1216)`, 1265 bytes.
 */
export const PQ_ADDRESS_HRP = 'orbpq';
export const PQ_ADDRESS_VERSION = 1;
export const PQ_ADDRESS_LABEL = 'orbinum/v1/address';
export const PQ_BUNDLE_SIZE = 1 + 48 + 1216;
