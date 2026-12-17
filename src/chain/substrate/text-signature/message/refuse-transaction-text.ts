import { utf8 } from './utf8';

const HEAD = utf8('Orbinum transaction\nchain: ');
const WRAPPED = utf8('<Bytes>Orbinum transaction\nchain: ');

const startsWith = (bytes: Uint8Array, prefix: Uint8Array) =>
    bytes.length >= prefix.length && prefix.every((b, i) => bytes[i] === b);

/** Whether `bytes` is a transaction text, bare or inside `<Bytes>`. */
export function isTransactionText(bytes: Uint8Array): boolean {
    return startsWith(bytes, HEAD) || startsWith(bytes, WRAPPED);
}

/**
 * Throws when raw bytes handed to a signer's `signBytes` are a transaction text, bare
 * or inside `<Bytes>`: the runtime accepts that signature as the transaction itself,
 * so a "sign this message" request could otherwise move funds. Transactions are signed
 * through the signer's own payload path, which renders the text from the payload.
 */
export function refuseTransactionText(bytes: Uint8Array): void {
    if (isTransactionText(bytes))
        throw new Error('signBytes: refusing to sign an Orbinum transaction text as raw bytes');
}
