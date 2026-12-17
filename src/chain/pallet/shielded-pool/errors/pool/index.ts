/**
 * Pool-admission rejections of an unsigned spend (`Custom error: N`): a gasless spend
 * that would fail is refused before any block, so these replace the pallet error names
 * for that path.
 */
export { extractPoolRejection } from './extract-pool-rejection';
export type { PoolRejection } from './pool-rejection';
export { poolRejectionKind } from './pool-rejection-kind';
export { poolRejectionName } from './pool-rejection-name';
export { POOL_REJECTIONS } from './pool-rejections';
