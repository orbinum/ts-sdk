/**
 * Private calls (`evm::private_call`): a bound spend that pays a keyless call account,
 * the first 20 bytes of a call digest the spend's proof derives from the note's key
 * (`callAccountOf`), so no signature authorizes it and none can be forged. Each step's
 * call is made from the account, then the ORB it holds comes back as one note; anything
 * else it is left holding stays with it, for the key's owner.
 */
export { callAccountOf } from './account';
export { assertCallDigest, assertPrivateCallRequest, assertPrivateCallTerms } from './check';
export { privateCallRequestCodec, privateCallRequestFields, readPrivateCallRequest } from './codec';
export { privateCallGasLimit, privateCallIntrinsicGas, privateCallMinFee } from './gas';
export { PRIVATE_CALL_MAX_GAS, PRIVATE_CALL_MAX_INPUT, PRIVATE_CALL_MAX_STEPS } from './limits';
export type { PrivateCallRequest, PrivateCallStep, PrivateCallTerms } from './types';
