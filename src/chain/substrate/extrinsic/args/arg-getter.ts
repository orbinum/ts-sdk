import type { FieldGet } from '../field-get';

/**
 * A field reader over an extrinsic's args, accepting every form a decoder names them
 * in: PAPI keeps the metadata's snake_case (`merkle_roots`), polkadot.js camelCases
 * them (`merkleRoots`), others go positional (`arg1`, `1`), so a decoder change never
 * drops a field in silence.
 */
export function argGetter(args: Record<string, unknown>): FieldGet {
    return (idx, name) => {
        if (name in args) return args[name];
        const camel = name.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
        if (camel in args) return args[camel];
        const argKey = `arg${idx}`;
        if (argKey in args) return args[argKey];
        if (idx in args) return args[idx];
        const strIdx = idx.toString();
        if (strIdx in args) return args[strIdx];
        return undefined;
    };
}
