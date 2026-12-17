import { fromHex, toHex } from '../../../foundation/encoding';
import type { Finality, NoteTreeLookup } from '../types';

/**
 * Whether the chain stored exactly `memoHex` with the commitment, read at `finality`.
 * The runtime keeps each note's memo once, as the spender's proof bound it, so a payment proof
 * whose memo differs was rewritten by someone holding it (its sender claim
 * swapped) and must not be believed. Throws when the node answers nonsense.
 */
export async function landedMemoMatches(
    tree: NoteTreeLookup,
    commitmentHex: string,
    memoHex: string,
    finality: Finality
): Promise<boolean> {
    const onChain: unknown = await tree.getCommitmentMemo(commitmentHex, finality);
    if (onChain === null) return false;
    if (typeof onChain !== 'string' || !/^0x(?:[0-9a-fA-F]{2})*$/.test(onChain)) {
        throw new Error('payment verification: the node returned a malformed memo');
    }
    return onChain.toLowerCase() === toHex(fromHex(memoHex));
}
