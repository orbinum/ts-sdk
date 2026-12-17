/** An event's payload: indexable fields, each and all stringifying the way polkadot.js codecs did. */
export interface EventData extends ArrayLike<{
    toString(): string;
    toJSON(): unknown;
    toHuman(): unknown;
}> {
    toJSON(): unknown;
    toHuman(): unknown;
}
