/** `str` cut in the middle with an ellipsis, keeping `start` leading and `end` trailing characters. */
export function truncateMiddle(str: string, start: number, end: number): string {
    if (!str) return '';
    if (str.length <= start + end + 1) return str;
    return `${str.slice(0, start)}…${end === 0 ? '' : str.slice(-end)}`;
}
