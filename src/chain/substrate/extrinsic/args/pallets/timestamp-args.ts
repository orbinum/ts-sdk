import type { FieldGet } from '../../field-get';

/** `Timestamp` call args by name, for call `m` (lowercase); null for a call not known here. */
export function timestampArgs(m: string, get: FieldGet): Record<string, unknown> | null {
    return m === 'set' ? { now: get(0, 'now') } : null;
}
