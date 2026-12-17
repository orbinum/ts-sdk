import type { OrbinumMethod } from './orbinum-method';

/** Every method name, for a wallet's dispatcher and for `isOrbinumMethod`. */
export const ORBINUM_METHODS = [
    'orbinum_requestAccounts',
    'orbinum_requestPrivateConnection',
    'orbinum_privacyAddress',
    'orbinum_accounts',
    'orbinum_chain',
    'orbinum_permissions',
    'orbinum_requestPermissions',
    'orbinum_transfer',
    'orbinum_privateTransfer',
    'orbinum_privateCall',
    'orbinum_signMessage',
] as const satisfies readonly OrbinumMethod[];
