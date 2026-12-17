import type { CandidacyRejection } from './candidacy-rejection';
import { CANDIDACY_REJECTIONS } from './candidacy-rejections';

const customCode = (error: unknown): number | null => {
    const seen = new Set<unknown>();
    const walk = (v: unknown): number | null => {
        if (!v || typeof v !== 'object' || seen.has(v)) return null;
        seen.add(v);
        const o = v as { type?: unknown; value?: unknown } & Record<string, unknown>;
        if (o.type === 'Custom' && typeof o.value === 'number') return o.value;
        for (const key of ['error', 'value', 'cause']) {
            const found = walk(o[key]);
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

/**
 * The reason inside a `staking.validate` rejection, or null. Reads the code from PAPI's
 * `{ type: 'Invalid', value: { type: 'Custom', value: n } }` and from a message's
 * `Custom(n)` / `Custom error: n`.
 */
export function candidacyRejection(error: unknown): CandidacyRejection | null {
    const code = customCode(error);
    return code !== null && code in CANDIDACY_REJECTIONS
        ? CANDIDACY_REJECTIONS[code as keyof typeof CANDIDACY_REJECTIONS]
        : null;
}
