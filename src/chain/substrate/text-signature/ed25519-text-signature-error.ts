/** The key signed something other than the transaction text; nothing was sent. */
export class Ed25519TextSignatureError extends Error {
    override name = 'Ed25519TextSignatureError';
}
