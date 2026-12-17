import { fromHex } from '../../encoding';
import { substrateSs58ToAccountIdHex } from './substrate-ss58-to-account-id-hex';

const MODL = [0x6d, 0x6f, 0x64, 0x6c];

/**
 * Whether `account` (SS58 or AccountId32 hex) is a pallet's keyless account
 * (`"modl" ‖ PalletId ‖ …`). Its last 12 bytes are zero like an EVM-mapped account's,
 * so this tells the two apart before mapping one to an EVM address.
 */
export function isPalletAccount(account: string): boolean {
    const hex = /^0x[0-9a-fA-F]{64}$/.test(account)
        ? account
        : substrateSs58ToAccountIdHex(account);
    if (!hex) return false;
    const bytes = fromHex(hex);
    return MODL.every((b, i) => bytes[i] === b);
}
