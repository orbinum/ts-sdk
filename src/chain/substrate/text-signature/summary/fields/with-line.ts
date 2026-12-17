import type { Line } from './line';

/** `lines` with `value` appended as `label`, or null when either is missing. */
export const withLine = (
    lines: Line[],
    label: string,
    value: string | null | undefined
): Line[] | null => (value == null ? null : [...lines, [label, value]]);
