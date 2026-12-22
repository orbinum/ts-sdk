import type { Eip1193ReadMethod } from './eip1193-read-method';
import { ORBINUM_EIP1193_METHODS } from './orbinum-eip1193-methods';

/** Whether `method` is a public read the wallet forwards to its node without asking. */
const READS: readonly string[] = ORBINUM_EIP1193_METHODS.reads;

export function isEip1193ReadMethod(method: unknown): method is Eip1193ReadMethod {
    return typeof method === 'string' && READS.includes(method);
}
