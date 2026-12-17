import type { StatusChangeEvent } from './status-change-event';

/** A subscriber to the provider's status transitions. */
export type StatusListener = (event: StatusChangeEvent) => void;
