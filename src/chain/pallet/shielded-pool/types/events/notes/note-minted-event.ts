/**
 * `NoteMinted { commitment, asset_id, value, leaf_index }`: a note the chain computed
 * and inserted itself, the output of a bound action. No memo: the wallet that built the
 * action knows its key and blinding.
 */
export type NoteMintedEvent = {
    commitment: string;
    assetId: number;
    value: bigint;
    leafIndex: number;
};
