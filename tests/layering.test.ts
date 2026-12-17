import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Layers point one way: `foundation → protocol → chain → provider`. A lower layer
 * importing a higher one fails here, by the path its import resolves to.
 *
 * `provider` is the dapp-facing entry and sits on top: it may read the layers below
 * (the private-call limits), and nothing below may depend on it. `protocol` reads
 * `foundation` only through `encoding`, `crypto` and `address/evm`: the WASI verifier
 * bundles protocol alone, and the rest of `address` brings `@polkadot/util-crypto`.
 */
const SRC = resolve(__dirname, '../src');
const RANK: Record<string, number> = { foundation: 0, protocol: 1, chain: 2, provider: 3 };

function files(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? files(path) : path.endsWith('.ts') ? [path] : [];
    });
}

const layerOf = (path: string) => relative(SRC, path).split(/[\\/]/)[0]!;

function upwardImports(): string[] {
    const found: string[] = [];
    for (const file of files(SRC)) {
        const from = RANK[layerOf(file)];
        if (from === undefined) continue;
        const source = readFileSync(file, 'utf8');
        for (const [, spec] of source.matchAll(
            /(?:import|export)[^'"]*?from\s+['"](\.[^'"]+)['"]/g
        )) {
            const to = RANK[layerOf(resolve(dirname(file), spec!))];
            if (to !== undefined && to > from) found.push(`${relative(SRC, file)} → ${spec}`);
        }
    }
    return found;
}

const PROTOCOL_FOUNDATION = new Set(['encoding', 'crypto', 'address/evm']);

function protocolFoundationImports(): string[] {
    const found: string[] = [];
    for (const file of files(join(SRC, 'protocol'))) {
        const source = readFileSync(file, 'utf8');
        for (const [, spec] of source.matchAll(
            /(?:import|export)[^'"]*?from\s+['"](\.[^'"]+)['"]/g
        )) {
            const target = relative(join(SRC, 'foundation'), resolve(dirname(file), spec!));
            if (target.startsWith('..')) continue;
            const parts = target.split(/[\\/]/);
            const allowed = [1, 2].some((n) =>
                PROTOCOL_FOUNDATION.has(parts.slice(0, n).join('/'))
            );
            if (!allowed) found.push(`${relative(SRC, file)} → ${spec}`);
        }
    }
    return found;
}

describe('layering', () => {
    it('never imports a higher layer', () => {
        expect(upwardImports()).toEqual([]);
    });

    it('keeps protocol off the address codecs, which the WASI verifier cannot bundle', () => {
        expect(protocolFoundationImports()).toEqual([]);
    });
});
