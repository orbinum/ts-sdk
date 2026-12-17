import type { PqRecipient } from '../pq-address';
import { assertFinality, landedLeafIndex, landedMemoMatches } from '../chain-lookup';
import type { Finality, NoteTreeLookup } from '../chain-lookup';
import { checkPqPaymentProof } from './check-pq-payment-proof';
import { decodePqPaymentProof } from './decode-pq-payment-proof';
import type { PqPaymentVerification } from './pq-payment-verification';

/**
 * `checkPqPaymentProof`, then the chain, in a finalized block unless `finality` says
 * `best`: the commitment must have landed with exactly the memo the proof carries, the
 * memo the spender's proof bound. A proof is a bearer token: anyone holding it can
 * present it, so key the order on `commitmentHex`, once. Throws when the node cannot
 * answer or answers nonsense: retry rather than reject an order that may be paid.
 */
export async function verifyPqPaymentProof(
    proof: string,
    options: {
        recipient: PqRecipient;
        tree: NoteTreeLookup;
        expected: { value: bigint; assetId: number };
        finality?: Finality;
    }
): Promise<PqPaymentVerification> {
    const finality = assertFinality(options.tree, options.finality ?? 'finalized');
    const checked = checkPqPaymentProof(proof, options);
    if (!checked.ok) return checked;
    const { commitmentHex } = checked.payment;
    const landed = await landedLeafIndex(options.tree, commitmentHex, finality);
    if (!landed) return { ok: false, reason: 'not-on-chain', payment: checked.payment };
    const memo = decodePqPaymentProof(proof)!.memo;
    if (
        !(await landedMemoMatches(
            options.tree,
            commitmentHex,
            memo,
            landed.final ? finality : 'best'
        ))
    ) {
        return { ok: false, reason: 'invalid-proof' };
    }
    if (!landed.final) return { ok: false, reason: 'not-final', payment: checked.payment };
    return { ok: true, payment: { ...checked.payment, leafIndex: landed.leafIndex } };
}
