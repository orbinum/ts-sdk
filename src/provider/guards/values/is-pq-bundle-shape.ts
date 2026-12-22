import { PQ_BUNDLE_SIZE } from '../../../protocol/pq-address';

/**
 * Looks like a payee's bundle: `0x` and `PQ_BUNDLE_SIZE` (1265) bytes of hex
 * (`version ‖ owner ‖ X-Wing key`). Whether it is the one an address commits to is the
 * wallet's check (`checkPqRecipient`).
 */
const BUNDLE_CHARS = 2 + PQ_BUNDLE_SIZE * 2;

export function isPqBundleShape(value: unknown): value is string {
    return (
        typeof value === 'string' && value.length === BUNDLE_CHARS && /^0x[0-9a-fA-F]*$/.test(value)
    );
}
