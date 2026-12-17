/**
 * `@orbinum/ts-sdk/browser`: connecting a browser wallet extension. Kept out of the
 * root entry so a Node host never loads `polkadot-api/pjs-signer`. Every function is
 * guarded: off-page it reports "no extension" instead of throwing on a missing
 * `window`. `getSubstrateSignerFromExtension` builds a signer from an extension account;
 * pair it with `hasInjectedExtensions()`.
 */
export {
    connectInjectedExtension,
    getInjectedExtensions,
    hasInjectedExtensions,
} from './chain/substrate/extensions';
export { getTxCreatorFromPjs as getSubstrateSignerFromExtension } from 'polkadot-api/pjs-signer';
export type { SignPayload, SignRaw } from 'polkadot-api/pjs-signer';
