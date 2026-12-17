import { extractPalletError } from '../extract-pallet-error';
import type { PalletErrorKind } from '../pallet-error-kind';
import { palletErrorKind } from '../pallet-error-kind-of';
import { poolRejectionKind } from '../pool';
import { isMissingMerkleProof } from './is-missing-merkle-proof';

/**
 * Classifies a RAW chain error: its pallet error name, else its pool-admission
 * rejection, else a missing merkle proof. The last matters: a ghost note surfaces as
 * the merkle-proof call failing rather than as a pallet rejection, because the spend
 * never reaches the chain.
 */
export function classifyChainError(rawMessage: string): PalletErrorKind {
    const name = extractPalletError(rawMessage);
    if (name !== null) {
        const kind = palletErrorKind(name);
        if (kind !== 'unknown') return kind;
    }
    const pool = poolRejectionKind(rawMessage);
    if (pool !== 'unknown') return pool;
    return isMissingMerkleProof(rawMessage) ? 'ghost-note' : 'unknown';
}
