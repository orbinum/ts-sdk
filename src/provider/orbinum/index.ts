/**
 * `window.orbinum`: the Orbinum-native provider, for what EIP-1193 has no words for:
 * public ORB transfers from the substrate account, private payments, private calls.
 */
export type { OrbinumEventMap, OrbinumEventName } from './events';
export { isOrbinumMethod, ORBINUM_METHODS } from './methods';
export type { OrbinumMethod, OrbinumMethods } from './methods';
export type { OrbinumProvider } from './orbinum-provider';
export type { OrbinumRequest } from './orbinum-request';
export type {
    OrbinumPrivateCallParams,
    OrbinumPrivateCallStep,
    OrbinumPrivateTransferParams,
    OrbinumRequestPermissionsParams,
    OrbinumSignMessageParams,
    OrbinumTransferParams,
} from './params';
export type {
    OrbinumAccount,
    OrbinumChainInfo,
    OrbinumConnection,
    OrbinumPermissions,
    OrbinumPrivacyAddress,
    OrbinumPrivateCallReceipt,
    OrbinumPrivateTransferReceipt,
    OrbinumSignature,
    OrbinumTransferReceipt,
} from './results';
