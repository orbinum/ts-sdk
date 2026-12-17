/** A decoded field as plain data: codec values serialise through `toJSON`. */
export function plain(value: unknown): unknown {
    return value !== null && typeof value === 'object' && 'toJSON' in value
        ? (value as { toJSON(): unknown }).toJSON()
        : value;
}
