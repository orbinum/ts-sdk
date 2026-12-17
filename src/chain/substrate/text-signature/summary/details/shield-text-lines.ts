import { formatOrb, textFingerprint, textHashFingerprint } from '../format';

/**
 * The lines an ORB shield's text shows: the amount, the new note's owner (its hidden
 * owner's first and last eight bytes), and the sealed memo's fingerprint. A host that
 * previews the text before signing shows these same lines.
 */
export function shieldTextLines(args: {
    amount: bigint;
    hiddenOwner: Uint8Array;
    encryptedMemo: Uint8Array;
}): [string, string][] {
    return [
        ['amount', formatOrb(args.amount)],
        ['note owner', textFingerprint(args.hiddenOwner)],
        ['memo', textHashFingerprint(args.encryptedMemo)],
    ];
}
