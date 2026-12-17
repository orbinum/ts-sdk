/** When an event fired: during an extrinsic (`asApplyExtrinsic` its index) or outside one. */
export interface EventPhase {
    isApplyExtrinsic: boolean;
    asApplyExtrinsic: {
        eq(n: number): boolean;
        toString(): string;
        toNumber(): number;
    };
}
