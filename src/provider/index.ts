/**
 * `@orbinum/ts-sdk/provider`: how a dapp talks to Orbinum Wallet. Its own entry, with
 * no peer at runtime: a dapp installs `@orbinum/ts-sdk` and imports this without
 * loading polkadot-api. The wallet implements what is described here; the dapp finds it
 * (`discovery`) and calls it: `window.orbinum` (`orbinum`) or its EIP-1193 provider
 * (`eip1193`, announced through `eip6963`), every request checked by shape (`guards`)
 * and refused with one set of codes (`errors`).
 */
export {
    getOrbinumEip1193Provider,
    getOrbinumProvider,
    ORBINUM_INITIALIZED_EVENT,
    waitForOrbinumProvider,
} from './discovery';
export { isEip1193ReadMethod, isOrbinumEip1193Method, ORBINUM_EIP1193_METHODS } from './eip1193';
export type {
    Eip1193EventMap,
    Eip1193EventName,
    Eip1193Provider,
    Eip1193ReadMethod,
    EthTransactionRequest,
    OrbinumEip1193Method,
    ProviderConnectInfo,
    ProviderMessage,
    RequestArguments,
} from './eip1193';
export {
    announceEip6963Provider,
    EIP6963_ANNOUNCE_PROVIDER,
    EIP6963_REQUEST_PROVIDER,
    isEip6963ProviderDetail,
    ORBINUM_WALLET_RDNS,
    requestEip6963Providers,
} from './eip6963';
export type { Eip6963ProviderDetail, Eip6963ProviderInfo } from './eip6963';
export { PROVIDER_ERROR_CODES, ProviderRpcError, providerRpcErrorOf } from './errors';
export type { ProviderErrorCode, ProviderRpcErrorShape } from './errors';
export {
    isEthAccountsPermissionRequest,
    isEthSendTransactionParams,
    isEvmAddressShape,
    isHexData,
    isHexQuantity,
    isOrbinumPrivateCallParams,
    isOrbinumPrivateTransferParams,
    isOrbinumRequestPermissionsParams,
    isOrbinumSignMessageParams,
    isOrbinumTransferParams,
    isPersonalSignParams,
    isPlanckString,
    isPqBundleShape,
    isPrivacyAddressShape,
    isRecord,
    isSignTypedDataV4Params,
    isSs58Shape,
    isSwitchChainParams,
    isUtf8Within,
    MAX_PLANCK,
    MAX_SIGN_MESSAGE_BYTES,
    MAX_TRANSACTION_DATA_BYTES,
    MAX_TYPED_DATA_CHARS,
} from './guards';
export { isOrbinumMethod, ORBINUM_METHODS } from './orbinum';
export type {
    OrbinumAccount,
    OrbinumChainInfo,
    OrbinumConnection,
    OrbinumEventMap,
    OrbinumEventName,
    OrbinumMethod,
    OrbinumMethods,
    OrbinumPermissions,
    OrbinumPrivateCallParams,
    OrbinumPrivateCallReceipt,
    OrbinumPrivateCallStep,
    OrbinumPrivacyAddress,
    OrbinumPrivateTransferParams,
    OrbinumPrivateTransferReceipt,
    OrbinumProvider,
    OrbinumRequest,
    OrbinumRequestPermissionsParams,
    OrbinumSignature,
    OrbinumSignMessageParams,
    OrbinumTransferParams,
    OrbinumTransferReceipt,
} from './orbinum';
export { createPageEvent, getPageWindow } from './page';
export type { PageEvent, PageEventListener, PageWindow } from './page';
export type { HexString, PlanckString } from './values';
