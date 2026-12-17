/** One step's gas: the least gas limit it succeeds with, or why it fails with the most. */
export type PrivateCallStepGas = { ok: true; gas: bigint } | { ok: false; error: string };
