/**
 * How an origin is connected: `none`, not at all (it may still ask for a private
 * payment, which tells it nothing about who paid); `private`, connected without sharing
 * any account (`orbinum_requestPrivateConnection`), so it may ask for private payments
 * and calls and the `orbpq1` address but sees no public account; `public`, it sees
 * the selected account's public addresses (`orbinum_requestAccounts`,
 * `eth_requestAccounts`) and may ask for anything.
 */
export type OrbinumConnection = 'none' | 'private' | 'public';
