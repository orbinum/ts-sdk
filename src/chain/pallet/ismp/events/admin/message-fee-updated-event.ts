/**
 * `MessageFeeUpdated { weight, byte_weight }`: the admin changed what a signed dispatch is
 * charged, in weight: `weight` per message plus `byteWeight` per body byte, each priced at
 * dispatch as any transaction's weight is.
 */
export type MessageFeeUpdatedEvent = {
    weight: bigint;
    byteWeight: bigint;
};
