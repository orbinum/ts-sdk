import type { FieldGet } from '../../field-get';

/**
 * `ShieldedPool` call args by name, for call `m` (lowercase): shields, spends (each with
 * its `work`, last), fee claims and the asset registry. Null for a call not known here.
 */
export function shieldedPoolArgs(m: string, get: FieldGet): Record<string, unknown> | null {
    const call = m.replace(/_/g, '');
    if (call === 'shield') {
        return {
            asset_id: get(0, 'asset_id'),
            amount: get(1, 'amount'),
            hidden_owner: get(2, 'hidden_owner'),
            encrypted_memo: get(3, 'encrypted_memo'),
        };
    }
    if (call === 'privatetransfer') {
        return {
            proof: get(0, 'proof'),
            merkle_roots: get(1, 'merkle_roots'),
            nullifiers: get(2, 'nullifiers'),
            commitments: get(3, 'commitments'),
            encrypted_memos: get(4, 'encrypted_memos'),
            asset_id: get(5, 'asset_id'),
            fee: get(6, 'fee'),
            statement_version: get(7, 'statement_version'),
            work: get(8, 'work'),
        };
    }
    if (call === 'unshield') {
        return {
            proof: get(0, 'proof'),
            merkle_root: get(1, 'merkle_root'),
            nullifier: get(2, 'nullifier'),
            asset_id: get(3, 'asset_id'),
            amount: get(4, 'amount'),
            recipient: get(5, 'recipient'),
            fee: get(6, 'fee'),
            change_commitment: get(7, 'change_commitment'),
            change_encrypted_memo: get(8, 'change_encrypted_memo'),
            statement_version: get(9, 'statement_version'),
            work: get(10, 'work'),
        };
    }
    if (call === 'boundspend') {
        return {
            proof: get(0, 'proof'),
            merkle_root: get(1, 'merkle_root'),
            nullifier: get(2, 'nullifier'),
            asset_id: get(3, 'asset_id'),
            amount: get(4, 'amount'),
            fee: get(5, 'fee'),
            change_commitment: get(6, 'change_commitment'),
            change_encrypted_memo: get(7, 'change_encrypted_memo'),
            statement_version: get(8, 'statement_version'),
            action: get(9, 'action'),
            work: get(10, 'work'),
        };
    }
    if (call === 'claimfees') return { asset_id: get(0, 'asset_id'), amount: get(1, 'amount') };
    if (call === 'registerasset') {
        return {
            name: get(0, 'name'),
            symbol: get(1, 'symbol'),
            decimals: get(2, 'decimals'),
            contract_address: get(3, 'contract_address'),
        };
    }
    if (call === 'verifyasset' || call === 'unverifyasset') return { asset_id: get(0, 'asset_id') };
    return null;
}
