import { handle } from '../handle';
import { MAX_DEPTH } from './max-depth';
import { MAX_INPUT } from './max-input';
import { nestsDeeperThan } from './nests-deeper-than';
import { readStdin } from './read-stdin';

/**
 * The answer to the request on stdin: `handle`'s, or an error when the input is too large,
 * nests too deep or is not JSON.
 */
export function answer(): unknown {
    const bytes = readStdin();
    if (!bytes) return { error: `input larger than ${MAX_INPUT} bytes` };
    const text = new TextDecoder().decode(bytes);
    if (nestsDeeperThan(text, MAX_DEPTH)) return { error: `input nests deeper than ${MAX_DEPTH}` };
    let input: unknown;
    try {
        input = JSON.parse(text);
    } catch {
        return { error: 'input is not JSON' };
    }
    return handle(input);
}
