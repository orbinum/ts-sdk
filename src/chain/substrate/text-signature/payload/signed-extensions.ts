/**
 * The runtime's `SignedExtra`, by metadata identifier, in order. Any other list means
 * the signing payload rebuilt here is not what the runtime verifies.
 */
export const SIGNED_EXTENSIONS = [
    'CheckNonZeroSender',
    'CheckSpecVersion',
    'CheckTxVersion',
    'CheckGenesis',
    'CheckMortality',
    'CheckNonce',
    'CheckWeight',
    'ChargeTransactionPayment',
    'CheckMetadataHash',
];
