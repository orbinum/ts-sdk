/**
 * Shape and size checks for what a page sends a wallet, one per method. They never
 * check meaning: a well-formed SS58 string may still carry a bad checksum, and the
 * wallet verifies that with the full SDK. A dapp may run them before sending, to fail
 * early; the wallet runs them on everything it receives.
 */
export {
    isEthAccountsPermissionRequest,
    isEthSendTransactionParams,
    isPersonalSignParams,
    isSignTypedDataV4Params,
    isSwitchChainParams,
} from './eip1193';
export {
    MAX_PLANCK,
    MAX_SIGN_MESSAGE_BYTES,
    MAX_TRANSACTION_DATA_BYTES,
    MAX_TYPED_DATA_CHARS,
} from './limits';
export {
    isOrbinumPrivateCallParams,
    isOrbinumPrivateTransferParams,
    isOrbinumRequestPermissionsParams,
    isOrbinumSignMessageParams,
    isOrbinumTransferParams,
} from './orbinum';
export {
    isEvmAddressShape,
    isHexData,
    isHexQuantity,
    isPlanckString,
    isPqBundleShape,
    isPrivacyAddressShape,
    isRecord,
    isSs58Shape,
    isUtf8Within,
} from './values';
