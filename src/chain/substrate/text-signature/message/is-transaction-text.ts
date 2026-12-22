import { utf8 } from './utf8';

/** Whether `bytes` is a transaction text, bare or inside `<Bytes>`. */
const HEAD = utf8('Orbinum transaction\nchain: ');
const WRAPPED = utf8('<Bytes>Orbinum transaction\nchain: ');

const startsWith = (bytes: Uint8Array, prefix: Uint8Array) =>
    bytes.length >= prefix.length && prefix.every((b, i) => bytes[i] === b);

export function isTransactionText(bytes: Uint8Array): boolean {
    return startsWith(bytes, HEAD) || startsWith(bytes, WRAPPED);
}
