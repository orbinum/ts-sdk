import { toHex } from '../../../../foundation';
import type { EventRecord } from '../../types';

/**
 * A `data` view over an event payload: indexable, with `toString`, `toJSON` and
 * `toHuman` that stringify the way polkadot.js codecs did (bigints as decimal text,
 * bytes and polkadot-api `Binary` values as hex).
 */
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
        const asHex: unknown = Reflect.get(v, 'asHex');
        if (typeof asHex === 'function') {
            try {
                return asHex.call(v);
            } catch {
                return Object.fromEntries(
                    Object.entries(v)
                        .filter(([, val]) => typeof val !== 'function')
                        .map(([k, val]) => [k, jsonifyValue(val)])
                );
            }
        }
        return Object.fromEntries(
            Object.entries(v)
                .filter(([, val]) => typeof val !== 'function')
                .map(([k, val]) => [k, jsonifyValue(val)])
        );
    }
    return v;
};

export function buildDataProxy(value: unknown): EventRecord['event']['data'] {
    const entries: unknown[] = Array.isArray(value)
        ? value
        : value !== null && typeof value === 'object'
          ? Object.values(value)
          : [value];

    const items = entries.map((v) => ({
        toString: () => formatValue(v),
        toJSON: () => jsonifyValue(v),
        toHuman: () => jsonifyValue(v),
        ...(v !== null && typeof v === 'object' ? v : {}),
    }));

    return Object.assign(items, {
        toJSON: () => jsonifyValue(value),
        toHuman: () => jsonifyValue(value),
    });
}
