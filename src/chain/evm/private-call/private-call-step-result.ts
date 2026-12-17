/** One step's outcome: what it returned, or the node's error (a revert reason included). */
export type PrivateCallStepResult = { ok: true; returnData: string } | { ok: false; error: string };
