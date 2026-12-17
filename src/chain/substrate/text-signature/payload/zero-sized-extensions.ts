/**
 * Extensions the runtime may add that encode to nothing, neither in the extrinsic nor
 * in the signed payload, so the payload is the same with or without them.
 * `CheckValidatorCandidacy` arrives with runtime spec 21, `CheckKeyWeight` (the
 * post-quantum signature check counted in the block) with spec 27, `CheckInboundBatch` (the
 * cap on an inbound ISMP batch's weight) after it.
 */
export const ZERO_SIZED_EXTENSIONS = [
    'CheckValidatorCandidacy',
    'CheckKeyWeight',
    'CheckInboundBatch',
];
