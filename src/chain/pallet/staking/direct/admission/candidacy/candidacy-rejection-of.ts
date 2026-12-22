import type { CandidacyRejection } from './candidacy-rejection';
import { CANDIDACY_REJECTIONS } from './candidacy-rejections';

/**
 * The reason inside a `staking.validate` rejection, or null. Reads the code from PAPI's
 * `{ type: 'Invalid', value: { type: 'Custom', value: n } }` and from a message's
 * `Custom(n)` / `Custom error: n`.
 */
const customCode = (error: unknown): number | null => {
    const seen = new Set<unknown>();
    const walk = (v: unknown): number | null => {
        if (!v || typeof v !== 'object' || seen.has(v)) return null;
        seen.add(v);
        const type: unknown = Reflect.get(v, 'type');
        const value: unknown = Reflect.get(v, 'value');
        if (type === 'Custom' && typeof value === 'number') return value;
        for (const key of ['error', 'value', 'cause']) {
            const found = walk(Reflect.get(v, key));
            if (found !== null) return found;
        }
        return null;
    };
    const structured = walk(error);
    if (structured !== null) return structured;
    const text = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
    const match = text.match(/Custom(?: error:|\(|"?,"value":)\s*(\d+)/);
    return match ? Number(match[1]) : null;
};

export function candidacyRejection(error: unknown): CandidacyRejection | null {
    const code = customCode(error);
    const byCode: Readonly<Record<number, CandidacyRejection>> = CANDIDACY_REJECTIONS;
    return code !== null && code in byCode ? (byCode[code] ?? null) : null;
}
