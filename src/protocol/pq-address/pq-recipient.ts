/**
 * A payee a verifier or a payer can rely on: its `orbpq1` address, the bundle that hashes
 * to it, and the owner that bundle carries, all `0x` hex (as `pq-note` takes digests).
 */
export type PqRecipient = {
    address: string;
    bundle: string;
    owner: string;
};
