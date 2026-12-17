import { DIGEST_BYTES } from '../../../../foundation/crypto';
import { toHex } from '../../../../foundation/encoding';
import { readAmount, readBytes, readInteger, readStruct } from '../../fields';
import type { PrivateCallRequest, PrivateCallStep } from '../types';

/** The request from its decoded form, or null; not checked. */
export function readPrivateCallRequest(raw: unknown): PrivateCallRequest | null {
    const body = readStruct(raw);
    const rawSteps = body['steps'];
    if (!Array.isArray(rawSteps)) return null;
    const steps: PrivateCallStep[] = [];
    for (const rawStep of rawSteps) {
        const s = readStruct(rawStep);
        const target = readBytes(s['target'], 20);
        const input = readBytes(s['input']);
        const value = readAmount(s['value']);
        if (!target || !input || value === null) return null;
        steps.push({ target: toHex(target), input, value });
    }
    const call = readBytes(body['call'], DIGEST_BYTES);
    const gasLimit = readAmount(body['gas_limit']);
    const minReturn = readAmount(body['min_return']);
    const hidden = readBytes(body['hidden'], DIGEST_BYTES);
    const deadline = readInteger(body['deadline']);
    if (!call || gasLimit === null || minReturn === null || !hidden || deadline === null) {
        return null;
    }
    return { call, deadline, gasLimit, steps, minReturn, hidden };
}
