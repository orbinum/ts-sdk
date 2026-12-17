import type { OrbinumClient } from '../orbinum-client';

/**
 * One liveness check of `client`: `system_health`, bounded by `timeoutMs`. Never throws:
 * a probe that failed is an answer, not an error.
 */
export async function probeClient(
    client: OrbinumClient | null,
    timeoutMs: number
): Promise<boolean> {
    if (!client) return false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
        await Promise.race([
            client.substrate.request('system_health', []),
            new Promise<never>((_, reject) => {
                timer = setTimeout(() => reject(new Error('timeout')), timeoutMs);
            }),
        ]);
        return true;
    } catch {
        return false;
    } finally {
        clearTimeout(timer);
    }
}
