import type { OrbinumEip1193Method } from './orbinum-eip1193-method';
import { ORBINUM_EIP1193_METHODS } from './orbinum-eip1193-methods';

/** Whether Orbinum Wallet answers `method` on its EIP-1193 provider. */
const ANSWERED: readonly string[] = Object.values(ORBINUM_EIP1193_METHODS).flat();

export function isOrbinumEip1193Method(method: unknown): method is OrbinumEip1193Method {
    return typeof method === 'string' && ANSWERED.includes(method);
}
