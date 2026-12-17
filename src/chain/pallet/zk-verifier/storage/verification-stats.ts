import type { SubstrateClient } from '../../../substrate/client';
import type { ZkVerificationStats } from '../types';
import { toVerificationStats } from './to-verification-stats';
import type { ZkVerifierStorage } from './zk-verifier-storage';

/**
 * How many proofs statement `version` of `circuitId` checked at the best block, and how many
 * verified; the storage defaults to zero counts, so null only when the node returns nothing.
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
