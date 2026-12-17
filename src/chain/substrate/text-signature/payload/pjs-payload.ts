import type { SignPayload } from 'polkadot-api/pjs-signer';

/** The pjs JSON payload polkadot-api hands a `signPayload`. */
export type PjsPayload = Parameters<SignPayload>[0];
