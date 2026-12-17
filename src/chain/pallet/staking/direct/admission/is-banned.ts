import type { Admission } from '../types';

/** Whether a ban is in force at the current block. */
export function isBanned(admission: Admission): boolean {
    const { ban, now } = admission;
    return ban === 'permanent' || (ban !== null && now < ban.until);
}
