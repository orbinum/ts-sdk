/** A payment as its proof shows it: the note's `commitmentHex`, value and asset. */
export type PqPayment = {
    commitmentHex: string;
    value: bigint;
    assetId: number;
};
