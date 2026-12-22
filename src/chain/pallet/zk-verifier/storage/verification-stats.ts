import type { SubstrateClient } from '../../../substrate/client';
import type { ZkVerificationStats } from '../types';
import { toVerificationStats } from './to-verification-stats';
import type { ZkVerifierStorage } from './zk-verifier-storage';

/**
 * How many proofs statement `version` of `circuitId` checked at the best block, and how many
 * verified; the storage defaults to zero counts, so null only when the node returns nothing.
 *
 * SAFETY: `substrate.unsafe` is polkadot-api's untyped API, which has no descriptors to
 * type it; the cast names the shape of the storage (`ZkVerifier.VerificationStats`) the
 * runtime's metadata declares, and an entry the runtime lacks throws when it is read.
 */
export async function verificationStats(
    substrate: SubstrateClient,
    circuitId: number,
    version: number
): Promise<ZkVerificationStats | null> {
    const storage = substrate.unsafe as unknown as ZkVerifierStorage;
    const raw = await storage.query.ZkVerifier.VerificationStats.getValue(circuitId, version, {
        at: 'best',
    });
    return raw ? toVerificationStats(raw) : null;
}
