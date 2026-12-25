import { describe, expect, it } from 'vitest';
import { shortHash, truncateMiddle } from '../../../src/foundation/text/string';

describe('truncateMiddle', () => {
    it('omits the suffix when only a prefix is requested', () => {
        expect(truncateMiddle('abcdefgh', 3, 0)).toBe('abc…');
        expect(shortHash('0123456789', 4, 0)).toBe('0123…');
    });

    it('keeps just the ellipsis when both lengths are zero', () => {
        expect(truncateMiddle('abcdefgh', 0, 0)).toBe('…');
    });

    it('preserves short strings and nonzero suffixes', () => {
        expect(truncateMiddle('abcd', 3, 0)).toBe('abcd');
        expect(truncateMiddle('abcdefgh', 2, 2)).toBe('ab…gh');
    });
});
