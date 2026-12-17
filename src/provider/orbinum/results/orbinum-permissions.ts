import type { OrbinumConnection } from './orbinum-connection';

/**
 * What the user has granted an origin, each asked for and revocable on its own:
 * `accounts`, the public accounts (`connection === 'public'`); `privacy`, the
 * `orbpq1` address beside them (`orbinum_requestPermissions`).
 */
export interface OrbinumPermissions {
    connection: OrbinumConnection;
    accounts: boolean;
    privacy: boolean;
}
