/**
 * Call names from the runtime metadata the transaction is built against: the creator
 * receives it as `payload.context.metadata`, so naming a call needs no request to the
 * node, and the names are those of the runtime that will render the text.
 */
export type { CallMetadata } from './call-metadata';
export type { CallName } from './call-name';
export { callNameFrom } from './call-name-from';
export { callNameIn } from './call-name-in';
