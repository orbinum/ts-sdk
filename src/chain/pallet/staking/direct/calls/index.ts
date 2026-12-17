/**
 * The staking, session and validator-set calls, each checked before signing: arguments
 * in the shape PAPI's metadata-driven API takes (by name), and refusals for what the
 * chain would refuse after taking the fee.
 */
export { bond, bondExtra, rebond, setPayee, unbond, withdrawUnbonded } from './bonding';
export { payoutStakers, payoutStakersByPage } from './payouts';
export { chill, kick, nominate, validate } from './roles';
export { deregisterValidator, purgeKeys, setKeys } from './session';
