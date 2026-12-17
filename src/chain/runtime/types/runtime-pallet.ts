import type { EVENT_FIELDS } from '../generated';

/** A pallet that declares events. */
export type RuntimePallet = keyof typeof EVENT_FIELDS;
