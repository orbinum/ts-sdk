/**
 * The scheme of a payment request (D10): `orbpay1:<orbpq1 address>:<bundle, base64url>`. What a
 * payee shares (as text or a QR code) so a payer has the bundle the address commits to: an
 * address alone is a hash and cannot be paid.
 */
export const PQ_PAYMENT_REQUEST_SCHEME = 'orbpay1:';
