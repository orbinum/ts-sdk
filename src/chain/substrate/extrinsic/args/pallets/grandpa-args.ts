import type { FieldGet } from '../../field-get';

/** `Grandpa` call args by name, for call `m` (lowercase); null for a call not known here. */
export function grandpaArgs(m: string, get: FieldGet): Record<string, unknown> | null {
    const call = m.replace(/_/g, '');
    if (call === 'reportequivocation' || call === 'reportequivocationunsigned') {
        return {
            equivocation_proof: get(0, 'equivocation_proof'),
            key_owner_proof: get(1, 'key_owner_proof'),
        };
    }
    if (call === 'notestalled') {
        return {
            delay: get(0, 'delay'),
            best_finalized_block_number: get(1, 'best_finalized_block_number'),
        };
    }
    return null;
}
