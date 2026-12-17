import type { POOL_REJECTIONS } from './pool-rejections';

/** A pool-admission rejection, by name. */
export type PoolRejection = (typeof POOL_REJECTIONS)[keyof typeof POOL_REJECTIONS];
