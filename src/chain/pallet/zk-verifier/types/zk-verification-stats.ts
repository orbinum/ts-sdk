/** How many proofs a STARK statement has checked, and how many verified (`ZkVerifier.VerificationStats`). */
export type ZkVerificationStats = {
    total: number;
    successful: number;
    failed: number;
};
