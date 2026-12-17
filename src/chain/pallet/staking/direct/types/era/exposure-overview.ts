/** A validator's exposure in an era: total and own stake, and how many nominators back it. */
export interface ExposureOverview {
    total: bigint;
    own: bigint;
    nominatorCount: number;
    pageCount: number;
}
