import { toHex } from '../../../../foundation';

/**
 * Child-trie key of a delivery receipt: `"RequestReceipts" ++ commitment`. Present means
 * the destination accepted the request; absent does NOT mean in transit: the handler
 * stores the receipt BEFORE the module callback and deletes it if the callback errs
 * (`modules/ismp/core/src/handlers/request.rs:112-125`), so a refused message and one
 * in flight look identical from outside.
 */
export function receiptKey(commitment: string): string {
    return `${toHex(new TextEncoder().encode('RequestReceipts'))}${commitment.slice(2)}`;
}
