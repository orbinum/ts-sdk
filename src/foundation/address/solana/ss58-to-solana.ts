import { base58Encode } from '@polkadot/util-crypto';
import { fromHex } from '../../encoding';
import { addressToAccountIdHex } from '../account';

/** The Solana spelling of an account (SS58 or AccountId32 hex), or null. */
export function ss58ToSolana(account: string): string | null {
    const hex = addressToAccountIdHex(account);
    return hex ? base58Encode(fromHex(hex)) : null;
}
