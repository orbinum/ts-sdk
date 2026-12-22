import { describe, it, expect } from 'vitest';
import {
    extractPalletError,
    isAlreadySpentError,
    isGhostNoteError,
    palletErrorKind,
    classifyChainError,
    KNOWN_PALLET_ERRORS,
    extractPoolRejection,
    poolRejectionKind,
} from '../../../../src/chain/pallet/shielded-pool/errors';

/**
 * Pallet-error classification. The classifiers drive automatic recovery — a
 * resync on already-spent, a purge on ghost note — so a misclassification
 * either skips a needed repair or destroys a live note.
 */
describe('a busy proof RPC is never a ghost note', () => {
    it.each([
        'Merkle proof queue is full, try again later',
        'privacy_getMerkleProofByCommitment failed: Merkle proof queue is full, try again later',
        'privacy_getMerkleProofByCommitment failed: Too many Merkle proofs in flight, try again later',
    ])('%s', (message) => {
        expect(isGhostNoteError(message)).toBe(false);
        expect(classifyChainError(message)).not.toBe('ghost-note');
    });

    it('still reads a real missing leaf as a ghost note', () => {
        expect(
            isGhostNoteError('privacy_getMerkleProofByCommitment failed: commitment not found')
        ).toBe(true);
    });
});

describe('extractPalletError', () => {
    it('reads the variant out of a Substrate error', () => {
        expect(extractPalletError('… message: Some("NullifierAlreadyUsed") …')).toBe(
            'NullifierAlreadyUsed'
        );
    });

    it("reads a signed extrinsic's TxResult error", () => {
        expect(extractPalletError('Module(ShieldedPool.ProofVerificationFailed)')).toBe(
            'ProofVerificationFailed'
        );
        expect(classifyChainError('Module(ShieldedPool.NullifierAlreadyUsed)')).toBe(
            'already-spent'
        );
    });

    it('reads the backslash-escaped form the EVM path nests in eth_call', () => {
        expect(extractPalletError('execution reverted: message: Some(\\"InvalidAmount\\")')).toBe(
            'InvalidAmount'
        );
    });

    it('returns null when no pallet error is present', () => {
        expect(extractPalletError('network timeout')).toBeNull();
    });
});

describe('isAlreadySpentError', () => {
    it('detects the pallet rejection after submit', () => {
        expect(isAlreadySpentError('… message: Some("NullifierAlreadyUsed") …')).toBe(true);
    });

    it('detects the local pre-flight wording', () => {
        expect(isAlreadySpentError('message: Some("NullifierAlreadySpent")')).toBe(true);
    });

    it('ignores unrelated errors', () => {
        expect(isAlreadySpentError('… message: Some("InvalidProof") …')).toBe(false);
        expect(isAlreadySpentError('network timeout')).toBe(false);
    });
});

describe('isGhostNoteError', () => {
    it('SECURITY: does NOT flag a stale merkle root as a ghost note', () => {
        expect(isGhostNoteError('… message: Some("UnknownMerkleRoot") …')).toBe(false);
        expect(classifyChainError('… message: Some("UnknownMerkleRoot") …')).toBe('stale-proof');
    });

    it('detects the merkle-proof RPC failing to find a leaf', () => {
        expect(isGhostNoteError('privacy_getMerkleProofByCommitment failed: no leaf')).toBe(true);
    });

    it('never flags an already-spent error as ghost', () => {
        expect(isGhostNoteError('… message: Some("NullifierAlreadyUsed") …')).toBe(false);
    });

    it('ignores unrelated errors', () => {
        expect(isGhostNoteError('network timeout')).toBe(false);
    });
});

describe('palletErrorKind', () => {
    it.each([
        ['NullifierAlreadyUsed', 'already-spent'],
        ['NullifierAlreadySpent', 'already-spent'],
        ['UnknownMerkleRoot', 'stale-proof'],
        ['InvalidAmount', 'amount'],
        ['FeeTooLow', 'amount'],
        ['InsufficientPendingFees', 'amount'],
        ['AssetIdAlreadyExists', 'asset'],
        ['FeeRecipientUnavailable', 'shape'],
        ['InvalidPublicInputs', 'proof'],
        ['UnsupportedStatementVersion', 'proof'],
        ['PoolResetting', 'paused'],
        ['SpendPriceUnpaid', 'paused'],
        ['PoolInsolvent', 'paused'],
        ['AssetNotVerified', 'asset'],
        ['AssetNotSupported', 'asset'],
        ['InvalidMemoSize', 'shape'],
        ['MerkleTreeFull', 'capacity'],
        ['InsufficientBalance', 'balance'],
    ])('classifies %s as %s', (name, kind) => {
        expect(palletErrorKind(name)).toBe(kind);
    });

    it('returns unknown for a name this version does not know', () => {
        expect(palletErrorKind('SomeFutureRuntimeError')).toBe('unknown');
    });

    it('keeps the destructive kinds apart', () => {
        const destructive = ['already-spent', 'ghost-note', 'stale-proof'];
        const counts = new Map<string, number>();
        for (const name of KNOWN_PALLET_ERRORS) {
            const kind = palletErrorKind(name);
            if (destructive.includes(kind)) counts.set(name, (counts.get(name) ?? 0) + 1);
        }
        expect([...counts.values()].every((n) => n === 1)).toBe(true);
    });
});

describe('classifyChainError', () => {
    it('reads the name out of a raw substrate error', () => {
        expect(classifyChainError('… message: Some("FeeTooLow") …')).toBe('amount');
    });

    it('reads the name out of the EVM path, where quotes are escaped', () => {
        expect(classifyChainError('evm error: Other("… message: Some(\\"EmptyProof\\") …")')).toBe(
            'proof'
        );
    });

    it('falls back to the merkle-proof RPC for a ghost note', () => {
        expect(classifyChainError('privacy_getMerkleProofByCommitment failed: no leaf')).toBe(
            'ghost-note'
        );
    });

    it('returns unknown for noise rather than guessing', () => {
        expect(classifyChainError('network timeout')).toBe('unknown');
    });
});

describe('bound spends (runtime spec 22)', () => {
    it('classifies a refused action and a pallet-backed asset', () => {
        expect(palletErrorKind('InvalidBoundAction')).toBe('shape');
        expect(palletErrorKind('AssetManagedByPallet')).toBe('asset');
        expect(classifyChainError('Invalid Transaction: Custom error: 14')).toBe('shape');
    });
});

describe('KNOWN_PALLET_ERRORS', () => {
    it('lists every classified name, so a host can build a copy table', () => {
        expect(KNOWN_PALLET_ERRORS).toContain('MerkleTreeFull');
        expect(KNOWN_PALLET_ERRORS).toContain('AssetNotVerified');
        expect(KNOWN_PALLET_ERRORS.length).toBeGreaterThanOrEqual(20);
    });

    it("is frozen — a host must not mutate the SDK's vocabulary", () => {
        expect(Object.isFrozen(KNOWN_PALLET_ERRORS)).toBe(true);
    });
});

describe('el mapa sigue al pallet', () => {
    it('no clasifica nombres que el pallet ya no declara', () => {
        expect(palletErrorKind('AmountTooSmall')).toBe('unknown');
    });

    it('clasifica las variantes de comisiones y activos que el pallet SÍ declara', () => {
        expect(palletErrorKind('InsufficientPendingFees')).toBe('amount');
        expect(palletErrorKind('AssetIdAlreadyExists')).toBe('asset');
        expect(palletErrorKind('FeeRecipientUnavailable')).toBe('shape');
    });
});

describe('pool rejection codes', () => {
    it('reads the code from either rendering', () => {
        expect(extractPoolRejection('1010: Invalid Transaction: Custom error: 12')).toBe(12);
        expect(extractPoolRejection('Invalid(Custom(13))')).toBe(13);
        expect(extractPoolRejection('something else')).toBeNull();
    });

    it('maps every code the pallet defines', () => {
        const kinds: Record<number, string> = {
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
        for (const [code, kind] of Object.entries(kinds)) {
            expect(poolRejectionKind(`Invalid Transaction: Custom error: ${code}`)).toBe(kind);
        }
        expect(poolRejectionKind('Invalid Transaction: Custom error: 99')).toBe('unknown');
    });

    it('treats Stale as already spent and Payment as a fee problem', () => {
        expect(poolRejectionKind('1010: Invalid Transaction: Transaction is outdated')).toBe(
            'already-spent'
        );
        expect(poolRejectionKind('1010: Invalid Transaction: Inability to pay some fees')).toBe(
            'amount'
        );
    });

    it('classifyChainError falls back to them after pallet names', () => {
        expect(classifyChainError('1010: Invalid Transaction: Custom error: 1')).toBe(
            'stale-proof'
        );
        expect(classifyChainError('message: Some("NullifierAlreadyUsed") Custom error: 12')).toBe(
            'already-spent'
        );
    });
});

describe('claim_fees errors', () => {
    it('classifies InsufficientPendingFees as an amount problem', () => {
        expect(palletErrorKind('InsufficientPendingFees')).toBe('amount');
        expect(classifyChainError('Module(ShieldedPool.InsufficientPendingFees)')).toBe('amount');
    });
});

describe('KNOWN_PALLET_ERRORS', () => {
    it('is the pallet error enum plus the names reached through the same path', () => {
        const pallet = [
            'CommitmentAlreadyExists',
            'NullifierAlreadyUsed',
            'UnknownMerkleRoot',
            'MerkleTreeFull',
            'InsufficientPoolBalance',
            'InvalidAmount',
            'TooManyInputsOrOutputs',
            'ProofVerificationFailed',
            'InvalidMemoSize',
            'MemoCommitmentMismatch',
            'InvalidAssetId',
            'AssetNotVerified',
            'InvalidRecipient',
            'FeeTooLow',
            'InvalidPublicSignals',
            'InsufficientPendingFees',
            'FeeRecipientUnavailable',
            'AssetIdAlreadyExists',
            'AssetNotSupported',
            'AssetManagedByPallet',
            'InvalidBoundAction',
            'PoolResetting',
            'InvalidFeeParameters',
            'AmountBelowBoundaryFee',
            'SpendPriceUnpaid',
            'PoolInsolvent',
        ];
        const other = [
            'NullifierAlreadySpent',
            'EmptyProof',
            'InvalidPublicInputs',
            'UnsupportedStatementVersion',
            'InsufficientBalance',
            'ExistentialDeposit',
        ];
        expect([...KNOWN_PALLET_ERRORS].sort()).toEqual([...pallet, ...other].sort());
    });
});
