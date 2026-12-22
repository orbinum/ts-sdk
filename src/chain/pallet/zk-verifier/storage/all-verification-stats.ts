import type { SubstrateClient } from '../../../substrate/client';
import type { ZkVerificationStats } from '../types';
import { toVerificationStats } from './to-verification-stats';
import type { ZkVerifierStorage } from './zk-verifier-storage';

/**
 * Every statement's verification counts at the best block, by circuit and statement
 * version.
 *
 * SAFETY: `substrate.unsafe` is polkadot-api's untyped API, which has no descriptors to
 * type it; the cast names the shape of the storage (`ZkVerifier.VerificationStats`) the
 * runtime's metadata declares, and an entry the runtime lacks throws when it is read.
 */
export async function allVerificationStats(
    substrate: SubstrateClient
): Promise<{ circuitId: number; version: number; stats: ZkVerificationStats }[]> {
    const storage = substrate.unsafe as unknown as ZkVerifierStorage;
    const entries = await storage.query.ZkVerifier.VerificationStats.getEntries({
        at: 'best',
    });
    return entries.map(({ keyArgs: [circuitId, version], value }) => ({
        circuitId,
        version,
        stats: toVerificationStats(value),
    }));
}
