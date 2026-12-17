import type { FieldGet } from '../../field-get';

/** `System` call args by name, for call `m` (lowercase); null for a call not known here. */
export function systemArgs(m: string, get: FieldGet): Record<string, unknown> | null {
    const call = m.replace(/_/g, '');
    if (call === 'remark' || call === 'remarkwithevent') return { remark: get(0, 'remark') };
    if (call === 'setheappages') return { pages: get(0, 'pages') };
    if (call === 'setcode' || call === 'setcodewithoutchecks') return { code: get(0, 'code') };
    if (call === 'setstorage') return { items: get(0, 'items') };
    if (call === 'killstorage') return { keys: get(0, 'keys') };
    if (call === 'killprefix') return { prefix: get(0, 'prefix'), subkeys: get(1, 'subkeys') };
    if (call === 'authorizeupgrade' || call === 'authorizeupgradewithoutchecks') {
        return { code_hash: get(0, 'code_hash') };
    }
    if (call === 'applyauthorizedupgrade') return { code: get(0, 'code') };
    return null;
}
