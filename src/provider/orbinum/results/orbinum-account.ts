import type { HexString } from '../../values';
import type { OrbinumPrivacyAddress } from './orbinum-privacy-address';

/**
 * A wallet account as a publicly connected dapp sees it: one account by its two public
 * names, the same account and one balance (`substrate` is the SS58 name of `evm`'s
 * AccountId32, `address ‖ 0x00×12`): `substrate` is what public ORB transfers pay from
 * (`orbinum_transfer`), `evm` what calls contracts through the EIP-1193 provider.
 * `name` is the name the user gave it, when they chose to share it; `privacy` its
 * `orbpq1` address and bundle, where it receives private payments, present only once the user
 * granted the origin the `privacy` permission, since it ties the public accounts to the
 * private one.
 */
export interface OrbinumAccount {
    substrate: string;
    evm: HexString;
    name?: string;
    privacy?: OrbinumPrivacyAddress;
}
