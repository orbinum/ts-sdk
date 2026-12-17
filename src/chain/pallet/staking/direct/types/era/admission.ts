/**
 * Who `pallet-validator-set` lets validate: the mode, and this account's allowlist
 * entry and ban (an end block, `'permanent'`, or null; an end in the past means no
 * ban). `now` is the block a transaction sent now is checked in (best + 1), against
 * which the ban is read; `openFloor` the runtime's self-bond floor while admission is
 * open (`openModeMinSelfBond`).
 */
export interface Admission {
    mode: 'Permissioned' | 'Open';
    approved: boolean;
    ban: { until: number } | 'permanent' | null;
    now: number;
    openFloor: bigint;
}
