/**
 * The runtime's event vocabulary, generated from its metadata
 * (`scripts/gen-event-fields.mjs`): a consumer reading a field by name types it
 * against these, so a field the runtime renames fails to compile instead of reading
 * as absent.
 */
export { eventFieldNames } from './event-field-names';
export { EVENT_FIELDS, EVENT_FIELDS_SPEC } from './generated';
export type { EventFieldName, EventFields, RuntimeEvent, RuntimePallet } from './types';
