import { toHex } from '../../../../foundation';
import type { EventRecord } from '../../types';

const formatValue = (v: unknown): string => {
    if (v instanceof Uint8Array) return toHex(v);
    if (typeof v === 'bigint') return v.toString();
    return String(v);
};

const jsonifyValue = (v: unknown): unknown => {
    if (v === null || v === undefined) return v;
    if (typeof v === 'bigint') return v.toString();
    if (v instanceof Uint8Array) return toHex(v);
    if (Array.isArray(v)) return v.map(jsonifyValue);
    if (typeof v === 'object') {
        const obj = v as Record<string, unknown>;
        if (typeof obj['asHex'] === 'function') {
            try {
                return (obj['asHex'] as () => string)();
            } catch {
                return Object.fromEntries(
                    Object.entries(obj)
                        .filter(([, val]) => typeof val !== 'function')
                        .map(([k, val]) => [k, jsonifyValue(val)])
                );
            }
        }
        return Object.fromEntries(
            Object.entries(obj)
                .filter(([, val]) => typeof val !== 'function')
                .map(([k, val]) => [k, jsonifyValue(val)])
        );
    }
    return v;
};

/**
 * A `data` view over an event payload: indexable, with `toString`, `toJSON` and
 * `toHuman` that stringify the way polkadot.js codecs did (bigints as decimal text,
 * bytes and polkadot-api `Binary` values as hex).
 */
export function buildDataProxy(value: unknown): EventRecord['event']['data'] {
    const entries: unknown[] = Array.isArray(value)
        ? value
        : value !== null && typeof value === 'object'
          ? Object.values(value as object)
          : [value];

    const items = entries.map((v) => ({
        toString: () => formatValue(v),
        toJSON: () => jsonifyValue(v),
        toHuman: () => jsonifyValue(v),
        ...(v !== null && typeof v === 'object' ? (v as object) : {}),
    }));

    return Object.assign(items as unknown as EventRecord['event']['data'], {
        toJSON: () => jsonifyValue(value),
        toHuman: () => jsonifyValue(value),
    });
}
