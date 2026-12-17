/** A decoded struct's fields by name; empty for anything else. */
export const readStruct = (v: unknown): Record<string, unknown> =>
    v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
