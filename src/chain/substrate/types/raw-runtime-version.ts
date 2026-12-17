/** `state_getRuntimeVersion` as the node sends it. */
export type RawRuntimeVersion = {
    specName: string;
    specVersion: number;
    implName: string;
    ss58Prefix?: number;
};
