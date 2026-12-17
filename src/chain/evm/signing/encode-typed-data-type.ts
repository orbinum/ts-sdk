import { baseTypeOf } from './base-type-of';
import type { TypedDataField } from './typed-data';

type Types = Record<string, TypedDataField[]>;

const structsReachedFrom = (type: string, types: Types): Set<string> => {
    if (types[type] === undefined) throw new Error(`typedData.types: no struct named "${type}"`);
    const found = new Set<string>();
    const visit = (name: string) => {
        if (found.has(name) || types[name] === undefined) return;
        found.add(name);
        for (const field of types[name]) visit(baseTypeOf(field.type));
    };
    visit(type);
    return found;
};

/**
 * EIP-712 `encodeType(primaryType)`, e.g. `Mail(Person from,Person to,string
 * contents)Person(…)`: the type's own signature, then every struct it reaches,
 * directly or through others, each once, sorted by name.
 */
export function encodeTypedDataType(primaryType: string, types: Types): string {
    const [primary, ...rest] = [...structsReachedFrom(primaryType, types)];
    const ordered = [primary!, ...rest.toSorted()];
    return ordered
        .map((name) => `${name}(${types[name]!.map((f) => `${f.type} ${f.name}`).join(',')})`)
        .join('');
}
