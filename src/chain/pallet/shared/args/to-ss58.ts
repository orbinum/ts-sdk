import { accountIdHexToSs58, addressToAccountIdHex } from '../../../../foundation';

/** `account` (SS58, AccountId32 hex or an EVM address) as SS58, or throws naming `where`: reads and calls key by SS58. */
export function toSs58(account: string, where: string): string {
    const hex = addressToAccountIdHex(account);
    const ss58 = hex ? accountIdHexToSs58(hex) : null;
    if (!ss58) throw new Error(`${where}: not an account address: ${account}`);
    return ss58;
}
