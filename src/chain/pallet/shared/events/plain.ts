/**
 * A decoded field as plain data: codec values serialise through `toJSON`.
 *
 * SAFETY: a value with a `toJSON` key is a codec, whose `toJSON` is a method; a value that
 * holds anything else there is not a decoded field, and calling it throws rather than
 * reading on.
 */
export function plain(value: unknown): unknown {
    return value !== null && typeof value === 'object' && 'toJSON' in value
        ? (value as { toJSON(): unknown }).toJSON()
        : value;
}
