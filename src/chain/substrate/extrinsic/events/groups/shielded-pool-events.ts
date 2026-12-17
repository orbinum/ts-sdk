import type { FieldGet } from '../../field-get';

/**
 * Shielded-pool event data by name, for event `e` (lowercase, no underscores); null
 * for another. A private transfer emits TWO events, `NullifiersSpent` and
 * `CommitmentsInserted`, split on purpose so an observer cannot pair inputs with
 * outputs. A bound spend pays its action's executor, and the action's output comes
 * later as `NoteMinted`, a leaf the chain computed itself. Spend fees are credited to
 * the block author's validator, and claimed by it.
 */
export function shieldedPoolEvents(e: string, get: FieldGet): Record<string, unknown> | null {
    if (e === 'shielded') {
        return {
            sender: get(0, 'depositor'),
            amount: get(1, 'amount'),
            commitment: get(2, 'commitment'),
            memo: get(3, 'encrypted_memo'),
            index: get(4, 'leaf_index'),
        };
    }
    if (e === 'nullifiersspent') return { nullifiers: get(0, 'nullifiers') };
    if (e === 'commitmentsinserted') {
        return {
            commitments: get(0, 'commitments'),
            memos: get(1, 'encrypted_memos'),
            indices: get(2, 'leaf_indices'),
        };
    }
    if (e === 'unshielded') {
        return {
            nullifier: get(0, 'nullifier'),
            amount: get(1, 'amount'),
            recipient: get(2, 'recipient'),
            change_commitment: get(3, 'change_commitment'),
            change_memo: get(4, 'change_encrypted_memo'),
            change_index: get(5, 'change_leaf_index'),
        };
    }
    if (e === 'boundspent') {
        return {
            nullifier: get(0, 'nullifier'),
            asset_id: get(1, 'asset_id'),
            amount: get(2, 'amount'),
            executor: get(3, 'executor'),
            change_commitment: get(4, 'change_commitment'),
            change_memo: get(5, 'change_encrypted_memo'),
            change_index: get(6, 'change_leaf_index'),
        };
    }
    if (e === 'noteminted') {
        return {
            commitment: get(0, 'commitment'),
            asset_id: get(1, 'asset_id'),
            value: get(2, 'value'),
            index: get(3, 'leaf_index'),
        };
    }
    if (e === 'merklerootupdated') {
        return {
            old_root: get(0, 'old_root'),
            new_root: get(1, 'new_root'),
            size: get(2, 'tree_size'),
        };
    }
    if (e === 'treesealed') {
        return {
            tree_id: get(0, 'tree_id'),
            final_root: get(1, 'final_root'),
            first_leaf_index: get(2, 'first_leaf_index'),
            leaf_count: get(3, 'leaf_count'),
        };
    }
    if (e === 'feecredited' || e === 'feesclaimed') {
        return {
            validator: get(0, 'validator'),
            asset_id: get(1, 'asset_id'),
            amount: get(2, 'amount'),
        };
    }
    if (e === 'assetregistered' || e === 'assetverified' || e === 'assetunverified') {
        return { asset_id: get(0, 'asset_id') };
    }
    if (e === 'legacypoolclosed') return { to_treasury: get(0, 'to_treasury') };
    if (e === 'poolreopened') return { removed: get(0, 'removed') };
    return null;
}
