/**
 * Looks like an `orbpq1` address: the prefix and 59 bech32 characters, lowercase.
 * Whether its checksum holds and a bundle hashes to it is the wallet's check
 * (`checkPqRecipient`).
 */
export function isPrivacyAddressShape(value: unknown): value is string {
    return typeof value === 'string' && /^orbpq1[02-9ac-hj-np-z]{59}$/.test(value);
}
