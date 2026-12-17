import { TRANSFER_SHAPES } from './transfer-shapes';

/** Whether `notes` is a transfer shape: 2, 4 or 8 inputs and as many outputs. */
export const isTransferShape = (notes: number): boolean => TRANSFER_SHAPES.includes(notes);
