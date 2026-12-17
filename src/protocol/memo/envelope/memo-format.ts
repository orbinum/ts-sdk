import { assertMemo } from './assert-memo';

/** The memo boundary check as an object: `validate` (`assertMemo`). */
export const MemoFormat = {
    validate: assertMemo,
} as const;
