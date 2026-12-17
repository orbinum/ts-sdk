import { toSs58 } from './to-ss58';

/** `list` as distinct SS58 accounts, at most `max`; throws, naming `where`, when empty, too long or repeated. */
export function accountList(list: unknown, max: number, where: string): string[] {
    if (!Array.isArray(list) || list.length === 0) throw new Error(`${where}: empty`);
    if (list.length > max) throw new Error(`${where}: at most ${max}`);
    const ss58 = list.map((a, i) => toSs58(String(a), `${where}[${i}]`));
    if (new Set(ss58).size !== ss58.length) throw new Error(`${where}: duplicates`);
    return ss58;
}
