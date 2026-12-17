import { isOrWrapsUnsignedOnlyCall } from './is-or-wraps-unsigned-only-call';

/** Throws before a spend, alone or wrapped, is handed to a signer. */
export function assertNotSignedSpend(tx: { decodedCall: unknown }): void {
    if (isOrWrapsUnsignedOnlyCall(tx.decodedCall)) {
        throw new Error(
            'Refusing to sign a shielded-pool spend: private_transfer, unshield and bound_spend are ' +
                'submitted unsigned, and a signature would tie the account to its nullifiers'
        );
    }
}
