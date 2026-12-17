import { keccak_256 } from '@noble/hashes/sha3.js';
import { concatBytes } from '@noble/hashes/utils.js';
import { fromHex } from '../../../foundation';
import { baseTypeOf } from './base-type-of';
import type { TypedDataField } from './typed-data';
import { typedDataTypeHash } from './typed-data-type-hash';

type Types = Record<string, TypedDataField[]>;

const MAX_DEPTH = 16;
const MAX_MEMBERS = 4096;

interface Budget {
    members: number;
    typeHashes: Map<string, Uint8Array>;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const integerOf = (value: unknown, where: string): bigint => {
    if (typeof value === 'bigint') return value;
    if (typeof value === 'number' && Number.isSafeInteger(value)) return BigInt(value);
    if (typeof value === 'string' && /^(-?\d{1,78}|0x[0-9a-fA-F]{1,64})$/.test(value)) {
        return BigInt(value);
    }
    throw new Error(`${where}: expected an integer (number, decimal or 0x string)`);
};

const bytesOf = (value: unknown, where: string): Uint8Array => {
    if (value instanceof Uint8Array) return value;
    if (typeof value === 'string' && /^0x([0-9a-fA-F]{2})*$/.test(value)) return fromHex(value);
    throw new Error(`${where}: expected 0x hex bytes`);
};

const word = (n: bigint): Uint8Array => {
    const out = new Uint8Array(32);
    for (let i = 31, rest = n; i >= 0; i--, rest >>= 8n) out[i] = Number(rest & 0xffn);
    return out;
};

const leftPad = (bytes: Uint8Array): Uint8Array => {
    const out = new Uint8Array(32);
    out.set(bytes, 32 - bytes.length);
    return out;
};

const encodeValue = (
    type: string,
    value: unknown,
    types: Types,
    where: string,
    depth: number,
    budget: Budget
): Uint8Array => {
    if (depth > MAX_DEPTH) throw new Error(`${where}: nested past ${MAX_DEPTH} levels`);
    if (++budget.members > MAX_MEMBERS) throw new Error(`${where}: over ${MAX_MEMBERS} members`);
    const array = /^(.*)\[(\d*)\]$/.exec(type);
    if (array) {
        const [, element, length] = array as unknown as [string, string, string];
        if (!Array.isArray(value)) throw new Error(`${where}: expected an array for ${type}`);
        if (budget.members + value.length > MAX_MEMBERS) {
            throw new Error(`${where}: over ${MAX_MEMBERS} members`);
        }
        if (length !== '' && value.length !== Number(length)) {
            throw new Error(`${where}: expected ${length} items, got ${value.length}`);
        }
        return keccak_256(
            concatBytes(
                ...value.map((item, i) =>
                    encodeValue(element, item, types, `${where}[${i}]`, depth + 1, budget)
                )
            )
        );
    }
    if (types[baseTypeOf(type)] !== undefined)
        return structHash(type, value, types, where, depth + 1, budget);
    if (type === 'string') {
        if (typeof value !== 'string') throw new Error(`${where}: expected a string`);
        return keccak_256(new TextEncoder().encode(value));
    }
    if (type === 'bytes') return keccak_256(bytesOf(value, where));
    if (type === 'bool') {
        if (typeof value !== 'boolean') throw new Error(`${where}: expected a boolean`);
        return word(value ? 1n : 0n);
    }
    if (type === 'address') {
        const bytes = bytesOf(value, where);
        if (bytes.length !== 20) throw new Error(`${where}: expected a 20-byte address`);
        return leftPad(bytes);
    }
    const fixedBytes = /^bytes(\d+)$/.exec(type);
    if (fixedBytes) {
        const size = Number(fixedBytes[1]);
        const bytes = bytesOf(value, where);
        if (size < 1 || size > 32 || bytes.length !== size) {
            throw new Error(`${where}: expected ${size} bytes for ${type}`);
        }
        const out = new Uint8Array(32);
        out.set(bytes);
        return out;
    }
    const integer = /^(u?)int(\d*)$/.exec(type);
    if (integer) {
        const unsigned = integer[1] === 'u';
        const bits = integer[2] === '' ? 256 : Number(integer[2]);
        if (bits < 8 || bits > 256 || bits % 8 !== 0) throw new Error(`${where}: bad type ${type}`);
        const n = integerOf(value, where);
        const max = unsigned ? (1n << BigInt(bits)) - 1n : (1n << BigInt(bits - 1)) - 1n;
        const min = unsigned ? 0n : -(1n << BigInt(bits - 1));
        if (n < min || n > max) throw new Error(`${where}: ${n} does not fit ${type}`);
        return word(n < 0n ? (1n << 256n) + n : n);
    }
    throw new Error(`${where}: unsupported type ${type}`);
};

const structHash = (
    type: string,
    value: unknown,
    types: Types,
    where: string,
    depth: number,
    budget: Budget
): Uint8Array => {
    const fields = types[type];
    if (fields === undefined) throw new Error(`${where}: no struct named "${type}"`);
    if (!isRecord(value)) throw new Error(`${where}: expected an object for ${type}`);
    const declared = new Set(fields.map((field) => field.name));
    const extra = Object.keys(value).find((key) => !declared.has(key));
    if (extra !== undefined) throw new Error(`${where}: "${extra}" is not a member of ${type}`);
    let typeHash = budget.typeHashes.get(type);
    if (typeHash === undefined) {
        typeHash = typedDataTypeHash(type, types);
        budget.typeHashes.set(type, typeHash);
    }
    const words = fields.map((field) =>
        encodeValue(field.type, value[field.name], types, `${where}.${field.name}`, depth, budget)
    );
    return keccak_256(concatBytes(typeHash, ...words));
};

/**
 * EIP-712 `hashStruct(type, value)` = `keccak256(typeHash ‖ encodeData(value))`, every
 * member encoded to one 32-byte word; a negative integer in two's complement over the
 * whole word, as the ABI encodes it. A member `type` does not declare throws, rather
 * than being left out of the hash: a wallet would show the person a field the
 * signature does not cover. So does a value nested past 16 levels or holding over
 * 4096 members in all. `where` names the value in errors.
 */
export function typedDataStructHash(
    type: string,
    value: unknown,
    types: Types,
    where: string
): Uint8Array {
    return structHash(type, value, types, where, 0, { members: 0, typeHashes: new Map() });
}
