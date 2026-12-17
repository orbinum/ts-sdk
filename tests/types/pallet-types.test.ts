import { describe, it, expect } from 'vitest';
import type {
    ShieldedEvent,
    NullifiersSpentEvent,
    CommitmentsInsertedEvent,
    UnshieldedEvent,
    MerkleRootUpdatedEvent,
    ShieldedPoolEvent,
} from '../../src/chain/pallet/shielded-pool/types/index';

/** Tests for pallet-events types. */
describe('pallet-events types', () => {
    it('ShieldedEvent holds expected fields', () => {
        const ev: ShieldedEvent = {
            depositor: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
            amount: 1_000_000n,
            commitment: '0xabc',
            encryptedMemo: '0xdef',
            leafIndex: 7,
        };
        expect(ev.leafIndex).toBe(7);
    });

    it('NullifiersSpentEvent holds nullifiers array', () => {
        const ev: NullifiersSpentEvent = {
            nullifiers: ['0x01', '0x02'],
        };
        expect(ev.nullifiers).toHaveLength(2);
    });

    it('CommitmentsInsertedEvent holds commitments, memos and indices', () => {
        const ev: CommitmentsInsertedEvent = {
            commitments: ['0x03', '0x04'],
            encryptedMemos: ['0x05', '0x06'],
            leafIndices: [8, 9],
        };
        expect(ev.commitments).toHaveLength(2);
        expect(ev.leafIndices).toEqual([8, 9]);
    });

    it('UnshieldedEvent holds expected fields for total unshield', () => {
        const ev: UnshieldedEvent = {
            nullifier: '0x01',
            amount: 250n,
            recipient: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
            changeCommitment: null,
            changeEncryptedMemo: null,
            changeLeafIndex: null,
        };
        expect(ev.amount).toBe(250n);
        expect(ev.changeCommitment).toBeNull();
        expect(ev.changeLeafIndex).toBeNull();
    });

    it('UnshieldedEvent holds changeCommitment as hex string for partial unshield', () => {
        const ev: UnshieldedEvent = {
            nullifier: '0x01',
            amount: 250n,
            recipient: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
            changeCommitment: '0x' + 'ab'.repeat(48),
            changeEncryptedMemo: '0x' + '00'.repeat(101),
            changeLeafIndex: 12,
        };
        expect(typeof ev.changeCommitment).toBe('string');
        expect(ev.changeLeafIndex).toBe(12);
        expect(ev.changeCommitment).toMatch(/^0x[a-f0-9]{96}$/);
    });

    it('MerkleRootUpdatedEvent holds expected fields', () => {
        const ev: MerkleRootUpdatedEvent = {
            oldRoot: '0xaaa',
            newRoot: '0xbbb',
            treeSize: 16,
        };
        expect(ev.treeSize).toBe(16);
    });

    it('ShieldedPoolEvent discriminated union narrows correctly', () => {
        const event: ShieldedPoolEvent = {
            type: 'Shielded',
            data: {
                depositor: '0xabc',
                amount: 1n,
                commitment: '0xdef',
                encryptedMemo: '0x000',
                leafIndex: 0,
            },
        };
        expect(event.type).toBe('Shielded');
        if (event.type === 'Shielded') {
            expect(event.data.leafIndex).toBe(0);
        }
    });

    it('ShieldedPoolEvent covers FeeCredited and FeesClaimed variants', () => {
        const credited: ShieldedPoolEvent = {
            type: 'FeeCredited',
            data: { validator: '5Grw', assetId: 0, amount: 1000n },
        };
        const claimed: ShieldedPoolEvent = {
            type: 'FeesClaimed',
            data: { validator: '5Grw', assetId: 0, amount: 1000n },
        };
        if (credited.type === 'FeeCredited') expect(credited.data.validator).toBe('5Grw');
        if (claimed.type === 'FeesClaimed') expect(claimed.data.amount).toBe(1000n);
    });

    it('ShieldedPoolEvent covers NullifiersSpent variant', () => {
        const event: ShieldedPoolEvent = {
            type: 'NullifiersSpent',
            data: {
                nullifiers: ['0x01'],
            },
        };
        expect(event.type).toBe('NullifiersSpent');
        if (event.type === 'NullifiersSpent') {
            expect(event.data.nullifiers).toHaveLength(1);
        }
    });

    it('ShieldedPoolEvent covers CommitmentsInserted variant', () => {
        const event: ShieldedPoolEvent = {
            type: 'CommitmentsInserted',
            data: {
                commitments: ['0x02'],
                encryptedMemos: ['0x03'],
                leafIndices: [1],
            },
        };
        expect(event.type).toBe('CommitmentsInserted');
        if (event.type === 'CommitmentsInserted') {
            expect(event.data.commitments).toHaveLength(1);
        }
    });

    it('ShieldedPoolEvent covers Unshielded variant', () => {
        const event: ShieldedPoolEvent = {
            type: 'Unshielded',
            data: {
                nullifier: '0x01',
                amount: 10n,
                recipient: '0x02',
                changeCommitment: null,
                changeEncryptedMemo: null,
                changeLeafIndex: null,
            },
        };
        expect(event.type).toBe('Unshielded');
    });

    it('ShieldedPoolEvent covers TreeSealed variant', () => {
        const event: ShieldedPoolEvent = {
            type: 'TreeSealed',
            data: { treeId: 0, finalRoot: '0xa', firstLeafIndex: 0, leafCount: 1_048_576 },
        };
        expect(event.type).toBe('TreeSealed');
    });

    it('ShieldedPoolEvent covers MerkleRootUpdated variant', () => {
        const event: ShieldedPoolEvent = {
            type: 'MerkleRootUpdated',
            data: { oldRoot: '0xa', newRoot: '0xb', treeSize: 4 },
        };
        expect(event.type).toBe('MerkleRootUpdated');
    });
});
