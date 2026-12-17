import type { PrivateCallStep } from '../types';

const CALL_GAS = 21_000n;
const ZERO_BYTE_GAS = 4n;
const NON_ZERO_BYTE_GAS = 16n;

/**
 * The gas the EVM charges `steps` before running them: a call's base cost and its
 * calldata, by zero and non-zero bytes. The runtime refuses a limit below it, so the
 * fee grows with a call's size, which an unsigned spend pays no length fee for.
 */
export function privateCallIntrinsicGas(steps: readonly PrivateCallStep[]): bigint {
    let gas = 0n;
    for (const step of steps) {
        let zeros = 0n;
        for (const byte of step.input) if (byte === 0) zeros++;
        const nonZeros = BigInt(step.input.length) - zeros;
        gas += CALL_GAS + zeros * ZERO_BYTE_GAS + nonZeros * NON_ZERO_BYTE_GAS;
    }
    return gas;
}
