/** A decoded enum value (`{ type, value }`), or null. */
const isVariant = (v: unknown): v is { type: string; value?: unknown } =>
    typeof v === 'object' && v !== null && 'type' in v && typeof v.type === 'string';

export function readVariant(v: unknown): { type: string; value?: unknown } | null {
    return isVariant(v) ? v : null;
}
