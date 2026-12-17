/** The `ZkVerifier` pallet: the verdicts it records per STARK statement, read from its storage. */
export { allVerificationStats, verificationStats } from './storage';
export { CircuitId } from './types';
export type { ZkVerificationStats } from './types';
export { ZkVerifierModule } from './zk-verifier-module';
