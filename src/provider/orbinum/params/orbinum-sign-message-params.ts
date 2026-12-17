/**
 * `orbinum_signMessage`: the connected account signs `message` (UTF-8, at most 16 KiB),
 * which the user reads in full before approving. Signed as `<Bytes>message</Bytes>`, the
 * Substrate convention that keeps a signed message from ever being a valid transaction,
 * with the account's own key (`OrbinumSignature.scheme`).
 */
export interface OrbinumSignMessageParams {
    message: string;
}
