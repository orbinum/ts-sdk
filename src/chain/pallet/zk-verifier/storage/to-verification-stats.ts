import type { RawVerificationStats, ZkVerificationStats } from '../types';

/** Stored counts as plain numbers: they stay far below 2^53, so a page can sum them. */
export function toVerificationStats(raw: RawVerificationStats): ZkVerificationStats {
    return {
        total: Number(raw.total_verifications),
        successful: Number(raw.successful_verifications),
        failed: Number(raw.failed_verifications),
    };
}
