import { ProtocolRefusal } from './protocol-refusal';

/**
 * `error` as a `ProtocolRefusal`, or null; matched by shape as well as by class, so a
 * refusal thrown by another copy of this package (a bundler duplicate) still reads.
 */
export function protocolRefusal(error: unknown): ProtocolRefusal | null {
    if (error instanceof ProtocolRefusal) return error;
    if (
        error instanceof Error &&
        error.name === 'ProtocolRefusal' &&
        typeof (error as Partial<ProtocolRefusal>).reason === 'string' &&
        typeof (error as Partial<ProtocolRefusal>).call === 'string'
    ) {
        return error as ProtocolRefusal;
    }
    return null;
}
