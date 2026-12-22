import { ProtocolRefusal } from './protocol-refusal';

/**
 * `error` as a `ProtocolRefusal`, or null; matched by shape as well as by class, so a
 * refusal thrown by another copy of this package (a bundler duplicate) still reads.
 */
const isRefusalShaped = (error: unknown): error is ProtocolRefusal =>
    error instanceof Error &&
    error.name === 'ProtocolRefusal' &&
    typeof Reflect.get(error, 'reason') === 'string' &&
    typeof Reflect.get(error, 'call') === 'string';

export function protocolRefusal(error: unknown): ProtocolRefusal | null {
    if (error instanceof ProtocolRefusal) return error;
    return isRefusalShaped(error) ? error : null;
}
