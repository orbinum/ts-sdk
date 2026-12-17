import { truncateMiddle } from './truncate-middle';

/** A hash shortened for inline display. */
export function shortHash(h: string, start = 8, end = 6): string {
    return truncateMiddle(h, start, end);
}
