import type { TxErrorKind } from './tx-error-kind';

const TX_ERRORS: [RegExp, TxErrorKind][] = [
    [/dropped from the tx pool/i, 'dropped'],
    [/still pending after \d+ms/i, 'pending'],
    [/Transaction is outdated/i, 'outdated'],
    [/Inability to pay some fees/i, 'cannot-pay-fees'],
    [/BadProof|bad signature/i, 'bad-signature'],
    [/client destroyed|disconnected|node is unreachable/i, 'disconnected'],
];

/** What kind of non-pallet failure `raw` is, or null. */
export function classifyTxError(raw: string): TxErrorKind | null {
    return TX_ERRORS.find(([pattern]) => pattern.test(raw))?.[1] ?? null;
}
