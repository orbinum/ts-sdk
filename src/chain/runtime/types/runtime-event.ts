import type { EVENT_FIELDS } from '../generated';
import type { RuntimePallet } from './runtime-pallet';

/** An event of pallet `P`. */
export type RuntimeEvent<P extends RuntimePallet> = keyof (typeof EVENT_FIELDS)[P] & string;
