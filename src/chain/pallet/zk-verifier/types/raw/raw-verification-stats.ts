/** A statement's verification counts as `ZkVerifier.VerificationStats` stores them. */
export type RawVerificationStats = {
    total_verifications: bigint | number;
    successful_verifications: bigint | number;
    failed_verifications: bigint | number;
};
