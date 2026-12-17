import { PQ_BUNDLE_SIZE } from '../../../protocol/pq-address';

const BUNDLE = new RegExp(`^0x[0-9a-fA-F]{${PQ_BUNDLE_SIZE * 2}}$`);

/**
 * Looks like a payee's bundle: `0x` and `PQ_BUNDLE_SIZE` (1265) bytes of hex
 * (`version ‖ owner ‖ X-Wing key`). Whether it is the one an address commits to is the
 * wallet's check (`checkPqRecipient`).
 */
export function isPqBundleShape(value: unknown): value is string {
    return typeof value === 'string' && BUNDLE.test(value);
}
