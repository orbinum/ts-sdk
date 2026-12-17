import type { UnifiedMetadata } from '@polkadot-api/substrate-bindings';

/** The parts of the metadata a call name is read from. */
export type CallMetadata = Pick<UnifiedMetadata, 'pallets' | 'lookup'>;
