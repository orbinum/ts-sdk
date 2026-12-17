import type { FieldGet } from '../field-get';

/** A field reader over an event's data: by declared name, then positional (`arg1`, `1`). */
export function eventGetter(data: Record<string, unknown>): FieldGet {
    return (idx, name) => {
        if (name in data) return data[name];
        const argKey = `arg${idx}`;
        if (argKey in data) return data[argKey];
        if (idx in data) return data[idx];
        const strIdx = idx.toString();
        if (strIdx in data) return data[strIdx];
        return undefined;
    };
}
