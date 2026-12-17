import type { getExtrinsicDecoder } from '@polkadot-api/tx-utils';

/** PAPI's extrinsic decoder for one runtime. */
export type ExtrinsicDecoder = ReturnType<typeof getExtrinsicDecoder>;
