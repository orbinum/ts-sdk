/** A decoded struct's fields by name; empty for anything else. */
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

export const readStruct = (v: unknown): Record<string, unknown> => (isRecord(v) ? v : {});
