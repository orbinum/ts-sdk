/**
 * How `formatBalance` renders an amount: `decimals` on chain (18), the `symbol`
 * appended (`'ORB'`) and whether to append it (`showSymbol`, true), and `precision`,
 * the most fraction digits shown (6), trailing zeros trimmed rather than padded.
 */
export interface FormatOptions {
    decimals?: number;
    symbol?: string;
    showSymbol?: boolean;
    precision?: number;
}
