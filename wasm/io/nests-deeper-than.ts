/**
 * Whether the JSON text opens more than `limit` arrays or objects inside one another,
 * brackets inside strings not counted. Run before `JSON.parse`; text that is not JSON
 * gets any answer here, since the parse refuses it next.
 */
export function nestsDeeperThan(text: string, limit: number): boolean {
    let depth = 0;
    let inString = false;
    for (let i = 0; i < text.length; i++) {
        const c = text.charCodeAt(i);
        if (inString) {
            if (c === 0x5c) i++;
            else if (c === 0x22) inString = false;
        } else if (c === 0x22) {
            inString = true;
        } else if (c === 0x5b || c === 0x7b) {
            if (++depth > limit) return true;
        } else if (c === 0x5d || c === 0x7d) {
            depth--;
        }
    }
    return false;
}
