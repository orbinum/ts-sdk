/**
 * How `waitForReceipt` polls: every `intervalMs` (500), with a soft deadline of
 * `timeoutMs` (60000), and `peerRpcUrl`, a second endpoint that tells a pending
 * transaction from one stranded on the first.
 */
export interface WaitForReceiptOptions {
    intervalMs?: number;
    timeoutMs?: number;
    peerRpcUrl?: string | undefined;
}
