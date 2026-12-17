import type { InjectedExtension, InjectedPolkadotAccount } from 'polkadot-api/pjs-signer';
import { getEd25519TextSigner } from '../text-signature';

const ECDSA_EXTENSION =
    'ECDSA extension accounts cannot sign Orbinum transactions; use an sr25519 or ed25519 account, or an EVM wallet';

/**
 * `extension` with each ed25519 account's `txCreator` signing the readable transaction
 * text through the account's own `signBytes` (the wallet's `signRaw`), the only
 * ed25519 signature the runtime accepts, and each ECDSA account's refusing before
 * asking the wallet (the chain checks ECDSA only as EIP-191 text from an EVM wallet).
 * Other accounts pass as is; swapped accounts are kept per original, so repeated reads
 * hand back the same signer.
 */
export function withTextSigners(extension: InjectedExtension): InjectedExtension {
    const swapped = new WeakMap<InjectedPolkadotAccount, InjectedPolkadotAccount>();
    const swapOne = (account: InjectedPolkadotAccount): InjectedPolkadotAccount => {
        if (account.type !== 'ed25519' && account.type !== 'ecdsa') return account;
        let text = swapped.get(account);
        if (!text) {
            const txCreator =
                account.type === 'ed25519'
                    ? getEd25519TextSigner(account.address, account.txCreator.signBytes)
                    : (Object.assign(() => Promise.reject(new Error(ECDSA_EXTENSION)), {
                          publicKey: account.txCreator.publicKey,
                          signBytes: account.txCreator.signBytes,
                      }) as unknown as InjectedPolkadotAccount['txCreator']);
            text = { ...account, txCreator };
            swapped.set(account, text);
        }
        return text;
    };
    const swap = (accounts: InjectedPolkadotAccount[]) => accounts.map(swapOne);
    return {
        ...extension,
        getAccounts: () => swap(extension.getAccounts()),
        subscribe: (cb) => extension.subscribe((accounts) => cb(swap(accounts))),
    };
}
