import type { TypedData } from './typed-data';

/**
 * Refuses typed data whose shape an honest dapp never sends, before any of it is
 * hashed: at most 64 struct types of at most 64 members, identifier names, member
 * types of at most 4 array dimensions, no member declared twice. Keeps a hostile
 * request from costing the wallet unbounded time or memory.
 */
const MAX_STRUCTS = 64;
const MAX_FIELDS = 64;
const NAME = /^[A-Za-z_$][\w$]{0,63}$/;
const TYPE = /^[A-Za-z_$][\w$]{0,63}(\[\d{0,6}\]){0,4}$/;

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

export function checkTypedDataShape(typedData: unknown): asserts typedData is TypedData {
    if (!isRecord(typedData)) throw new Error('typedData: expected an object');
    const { types, primaryType, domain, message } = typedData;
    if (!isRecord(types)) throw new Error('typedData.types: expected an object');
    const names = Object.keys(types);
    if (names.length > MAX_STRUCTS) throw new Error(`typedData.types: over ${MAX_STRUCTS} structs`);
    for (const name of names) {
        if (!NAME.test(name))
            throw new Error('typedData.types: a struct name is not an identifier');
        const fields = types[name];
        if (!Array.isArray(fields) || fields.length > MAX_FIELDS) {
            throw new Error(`typedData.types.${name}: expected at most ${MAX_FIELDS} members`);
        }
        const seen = new Set<string>();
        for (const field of fields) {
            if (
                !isRecord(field) ||
                typeof field['name'] !== 'string' ||
                typeof field['type'] !== 'string' ||
                !NAME.test(field['name']) ||
                !TYPE.test(field['type'])
            ) {
                throw new Error(`typedData.types.${name}: malformed member`);
            }
            if (seen.has(field['name'])) {
                throw new Error(`typedData.types.${name}: "${field['name']}" declared twice`);
            }
            seen.add(field['name']);
        }
    }
    if (typeof primaryType !== 'string' || !NAME.test(primaryType)) {
        throw new Error('typedData.primaryType: expected a struct name');
    }
    if (!isRecord(domain)) throw new Error('typedData.domain: expected an object');
    if (primaryType !== 'EIP712Domain' && !isRecord(message)) {
        throw new Error('typedData.message: expected an object');
    }
}
