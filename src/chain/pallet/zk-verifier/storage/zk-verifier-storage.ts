import type { RawVerificationStats } from '../types';

type At = { at: 'best' };

/** The `ZkVerifier` storage this client reads, through PAPI's untyped API. */
export type ZkVerifierStorage = {
    query: {
        ZkVerifier: {
            VerificationStats: {
                getValue(
                    circuit: number,
                    version: number,
                    at: At
                ): Promise<RawVerificationStats | undefined>;
                getEntries(
                    at: At
                ): Promise<{ keyArgs: [number, number]; value: RawVerificationStats }[]>;
            };
        };
    };
};
