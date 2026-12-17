/**
 * `MessageFeeUpdated { fee, byte_fee }`: the admin changed what a signed dispatch costs,
 * `fee` per message plus `byteFee` per body byte, in planck.
 */
export type MessageFeeUpdatedEvent = {
    fee: bigint;
    byteFee: bigint;
};
