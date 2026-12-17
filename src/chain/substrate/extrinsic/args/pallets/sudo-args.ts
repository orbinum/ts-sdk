import type { FieldGet } from '../../field-get';

/** `Sudo` call args by name, for call `m` (lowercase); null for a call not known here. */
export function sudoArgs(m: string, get: FieldGet): Record<string, unknown> | null {
    const call = m.replace(/_/g, '');
    if (call === 'sudo') return { call: get(0, 'call') };
    if (call === 'sudouncheckedweight') return { call: get(0, 'call'), weight: get(1, 'weight') };
    if (call === 'setkey') return { new: get(0, 'new') };
    if (call === 'sudoas') return { who: get(0, 'who'), call: get(1, 'call') };
    return null;
}
