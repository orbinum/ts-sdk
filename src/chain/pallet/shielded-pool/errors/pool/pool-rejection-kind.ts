import type { PalletErrorKind } from '../pallet-error-kind';
import { extractPoolRejection } from './extract-pool-rejection';

const POOL_REJECTION_KINDS: Readonly<Record<number, PalletErrorKind>> = {
    1: 'stale-proof',
    2: 'shape',
    3: 'amount',
    4: 'amount',
    10: 'proof',
    11: 'shape',
    12: 'proof',
    13: 'shape',
    14: 'shape',
    15: 'paused',
    16: 'proof',
};

/**
 * Classifies a pool-admission rejection: an unknown root is a stale proof (prove
 * against a fresh root), an invalid spend or action a shape failure (a check the
 * dispatchable would fail), a pool being swept a pause, and too little `work` a proof
 * failure (the wallet ground less than the runtime asks: a bug or an outdated wallet).
 * Besides the custom codes, `Stale` (the nullifier is already
 * spent) and `Payment` (fee below the floor) arrive as standard invalid-transaction
 * variants.
 */
export function poolRejectionKind(raw: string): PalletErrorKind {
    const code = extractPoolRejection(raw);
    if (code !== null) return POOL_REJECTION_KINDS[code] ?? 'unknown';
    if (/Transaction is outdated|\bStale\b/.test(raw)) return 'already-spent';
    if (/Inability to pay some fees|\bPayment\b/.test(raw)) return 'amount';
    return 'unknown';
}
