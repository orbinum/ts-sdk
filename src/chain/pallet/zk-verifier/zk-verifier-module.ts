import type { SubstrateClient } from '../../substrate/client';
import { allVerificationStats, verificationStats } from './storage';
import type { ZkVerificationStats } from './types';

/**
 * The `ZkVerifier` pallet bound to one client: a facade over the functions of the same
 * names. The post-quantum verifier has no keys and no calls: each statement's AIR and its
 * FRI parameters are the key, pinned in the runtime, so all there is to read is how many
 * proofs each (circuit, statement version) checked.
 */
export class ZkVerifierModule {
    constructor(private readonly substrate: SubstrateClient) {}

    verificationStats(circuitId: number, version: number): Promise<ZkVerificationStats | null> {
        return verificationStats(this.substrate, circuitId, version);
    }

    allVerificationStats(): Promise<
        { circuitId: number; version: number; stats: ZkVerificationStats }[]
    > {
        return allVerificationStats(this.substrate);
    }
}
