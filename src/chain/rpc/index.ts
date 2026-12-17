/**
 * The node's JSON-RPC surface beyond PAPI: the `privacy_*` and `chain_*` endpoints,
 * batched JSON-RPC over HTTP, retrying a busy node, and checking subtree roots and leaf windows.
 */
export { ChainModule, isValidator } from './chain-state';
export { batchResults, jsonRpcBatch, postJsonWithRetry, readJsonCapped, wsUrlToHttp } from './http';
export type { BatchOptions, JsonRpcCall } from './http';
export { withBusyRetry } from './busy';
export type { BusyRetryOptions } from './busy';
export {
    getCommitmentMemo,
    getFinalizedLeafIndex,
    getLeafWindow,
    getMerkleProof,
    getMerkleProofByCommitment,
    getMerkleRoot,
    getNullifierStatus,
    getPoolStats,
    getSubtreeRoots,
    PrivacyModule,
} from './privacy';
export {
    InvalidSubtreeRootsError,
    MAX_SUBTREE_ROOTS_PER_CALL,
    parseSubtreeRoots,
} from './subtree-roots';
export { InvalidLeafWindowError, LEAF_WINDOW_SIZE, parseLeafWindow } from './leaf-window';
export type {
    PrivacyMerkleProof,
    RpcRequester,
    RpcV2LeafWindow,
    RpcV2MerkleProof,
    RpcV2NullifierStatus,
    RpcV2PoolAssetBalance,
    RpcV2PoolStats,
    RpcV2SubtreeRoots,
} from './types';
