import { MAX_INPUT } from './max-input';

/** Everything on stdin, or null once it passes `MAX_INPUT`. */
export function readStdin(): Uint8Array | null {
    const chunks: Uint8Array[] = [];
    let total = 0;
    for (;;) {
        const buffer = new Uint8Array(4096);
        const read = Javy.IO.readSync(0, buffer);
        if (read === 0) break;
        total += read;
        if (total > MAX_INPUT) return null;
        chunks.push(buffer.subarray(0, read));
    }
    const all = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
        all.set(chunk, offset);
        offset += chunk.length;
    }
    return all;
}
