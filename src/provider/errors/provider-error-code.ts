import type { PROVIDER_ERROR_CODES } from './provider-error-codes';

/** A code a provider rejects with. */
export type ProviderErrorCode = (typeof PROVIDER_ERROR_CODES)[keyof typeof PROVIDER_ERROR_CODES];
