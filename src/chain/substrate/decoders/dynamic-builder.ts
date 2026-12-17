import type { getDynamicBuilder } from '@polkadot-api/metadata-builders';

/** PAPI's metadata-driven SCALE builder for one runtime. */
export type DynamicBuilder = ReturnType<typeof getDynamicBuilder>;
