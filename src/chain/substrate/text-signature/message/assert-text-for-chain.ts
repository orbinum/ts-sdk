import { assertExpectedGenesis } from '../payload/assert-expected-genesis';
import { transactionTextGenesis } from './transaction-text-genesis';

/** Throws, before anything is signed, unless `bytes` is a transaction text whose `chain:` line names `expected` (no `expected` checks only that it is a transaction text). */
export function assertTextForChain(bytes: Uint8Array, expected: string | undefined): void {
    const genesis = transactionTextGenesis(bytes);
    if (genesis === null) {
        throw new Error('signTransactionText: not an Orbinum transaction text');
    }
    assertExpectedGenesis(genesis, expected);
}
