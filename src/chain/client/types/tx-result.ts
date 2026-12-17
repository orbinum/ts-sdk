import type { TxLeaf } from './tx-leaf';

/**
 * The outcome of an extrinsic (shield, unshield, transfer…). `ok` is about the
 * DISPATCH, not the submission: a result can carry a real `txHash` and `blockHash` (the
 * extrinsic was included) while `ok` is false because the pallet rejected it, so a
 * caller that only checks for a thrown error treats a failed spend as a successful one.
 * `error` is the dispatch error, only when `ok` is false; `fee` the planck charged, as
 * decimal text, from the inclusion's `TransactionFeePaid` event, absent for an unsigned
 * extrinsic, which pays none. `blockIndex` the extrinsic's index in its block, when the
 * node reported it. `leaves` the commitments it inserted in the tree, with their leaves, read
 * from its own events: absent when it inserted none or the result was recovered without them.
 */
export type TxResult = {
    txHash: string;
    blockHash: string;
    blockNumber: number;
    blockIndex?: number;
    ok: boolean;
    error?: string;
    fee?: string;
    leaves?: TxLeaf[];
};
