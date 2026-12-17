import type {
    OrbinumPrivateCallParams,
    OrbinumPrivateTransferParams,
    OrbinumRequestPermissionsParams,
    OrbinumSignMessageParams,
    OrbinumTransferParams,
} from '../params';
import type {
    OrbinumAccount,
    OrbinumChainInfo,
    OrbinumPermissions,
    OrbinumPrivacyAddress,
    OrbinumPrivateCallReceipt,
    OrbinumPrivateTransferReceipt,
    OrbinumSignature,
    OrbinumTransferReceipt,
} from '../results';

/**
 * Every method of `window.orbinum`: what it takes and what it resolves to. Reads cost
 * nothing; `orbinum_requestAccounts` connects publicly, asking the user once to share
 * the selected account; `orbinum_requestPrivateConnection` connects privately, asking
 * once to connect without sharing any account (a site already connected is answered
 * with what it has); `orbinum_requestPermissions` asks once per origin;
 * `orbinum_privacyAddress` is the `orbpq1` address and bundle once the origin has the `privacy`
 * permission, else null; `orbinum_accounts` the accounts it may use, without asking,
 * empty when not connected. Every payment and signature asks the user every time.
 */
export interface OrbinumMethods {
    orbinum_requestAccounts: { params: undefined; result: OrbinumAccount[] };
    orbinum_requestPrivateConnection: { params: undefined; result: OrbinumPermissions };
    orbinum_privacyAddress: { params: undefined; result: OrbinumPrivacyAddress | null };
    orbinum_accounts: { params: undefined; result: OrbinumAccount[] };
    orbinum_chain: { params: undefined; result: OrbinumChainInfo };
    orbinum_permissions: { params: undefined; result: OrbinumPermissions };
    orbinum_requestPermissions: {
        params: OrbinumRequestPermissionsParams;
        result: OrbinumPermissions;
    };
    orbinum_transfer: { params: OrbinumTransferParams; result: OrbinumTransferReceipt };
    orbinum_privateTransfer: {
        params: OrbinumPrivateTransferParams;
        result: OrbinumPrivateTransferReceipt;
    };
    orbinum_privateCall: { params: OrbinumPrivateCallParams; result: OrbinumPrivateCallReceipt };
    orbinum_signMessage: { params: OrbinumSignMessageParams; result: OrbinumSignature };
}
