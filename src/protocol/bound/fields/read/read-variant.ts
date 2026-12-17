/** A decoded enum value (`{ type, value }`), or null. */
export function readVariant(v: unknown): { type: string; value?: unknown } | null {
    return v && typeof v === 'object' && typeof (v as { type?: unknown }).type === 'string'
        ? (v as { type: string; value?: unknown })
        : null;
}
