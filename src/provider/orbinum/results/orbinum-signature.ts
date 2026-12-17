import type { HexString } from '../../values';

/**
 * A signed message, and the SS58 account that made it. Every Orbinum Wallet account
 * signs with a secp256k1 key, its SS58 account the EVM address's (`address ‖ 0x00×12`),
 * so the scheme is `eip191`: `r ‖ s ‖ v` (65 bytes) over `personal_sign`'s hash of
 * `<Bytes>message</Bytes>`. Recover it with `recoverEip191` over those wrapped bytes and
 * map the address with `evmToSubstrate` to check it is `signer`.
 */
export interface OrbinumSignature {
    signature: HexString;
    signer: string;
    scheme: 'eip191';
}
