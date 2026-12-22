/**
 * Waiting for an EVM transaction's receipt, telling when it is stranded on the node, and
 * reading the reason a call reverted.
 */
export { isStrandedOnNode } from './is-stranded-on-node';
export { revertDetail } from './revert-detail';
export type { ReceiptSource } from './receipt-source';
export { waitForReceipt } from './wait-for-receipt';
export type { WaitForReceiptOptions } from './wait-for-receipt-options';
