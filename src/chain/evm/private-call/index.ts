/**
 * A private call's steps run from its call account before it is proved: its fee is paid
 * even when a step fails, so a wallet simulates each step (`simulatePrivateCall`) and
 * sizes its gas (`estimatePrivateCallGas`) first. Steps are called one by one on the
 * same state, not in sequence.
 */
export { estimatePrivateCallGas } from './estimate-private-call-gas';
export type { PrivateCallStepGas } from './private-call-step-gas';
export type { PrivateCallStepResult } from './private-call-step-result';
export { simulatePrivateCall } from './simulate-private-call';
