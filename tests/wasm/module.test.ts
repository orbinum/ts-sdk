import {
    closeSync,
    existsSync,
    mkdtempSync,
    openSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { WASI } from 'node:wasi';
import { describe, expect, it } from 'vitest';
import { handle } from '../../wasm/handle';
import { ALICE, BOB, PAID_PROOF, PAID_VALUE, WRONG_KEY_PROOF } from '../helpers/pq-payment';

/**
 * The built `orbinum-verify.wasm`, run as a WASI command the way a Python or Go
 * backend runs it: JSON on stdin, JSON on stdout. Skipped until the module is
 * built (`pnpm build:wasm`, which needs Javy); CI builds it and runs this.
 */
const { WebAssembly: wasm } = globalThis as unknown as {
    WebAssembly: {
        compile(bytes: Uint8Array): Promise<object>;
        instantiate(module: object, imports: object): Promise<object>;
    };
};

const MODULE = join(import.meta.dirname, '../../dist-wasm/orbinum-verify.wasm');
const built = existsSync(MODULE);

async function run(input: string): Promise<unknown> {
    const dir = mkdtempSync(join(tmpdir(), 'orbinum-verify-'));
    try {
        writeFileSync(join(dir, 'in'), input);
        writeFileSync(join(dir, 'out'), '');
        const stdin = openSync(join(dir, 'in'), 'r');
        const stdout = openSync(join(dir, 'out'), 'w');
        try {
            const wasi = new WASI({
                version: 'preview1',
                stdin,
                stdout,
                stderr: 2,
                returnOnExit: true,
            });
            const module = await wasm.compile(readFileSync(MODULE));
            const instance = await wasm.instantiate(module, wasi.getImportObject());
            wasi.start(instance as Parameters<WASI['start']>[0]);
        } finally {
            closeSync(stdin);
            closeSync(stdout);
        }
        return JSON.parse(readFileSync(join(dir, 'out'), 'utf8'));
    } finally {
        rmSync(dir, { recursive: true, force: true });
    }
}

const required = process.env['ORBINUM_REQUIRE_WASM'] === '1';

it.runIf(required)('orbinum-verify.wasm is built', () => {
    expect(built, `${MODULE} missing: run pnpm build:wasm`).toBe(true);
});

describe.skipIf(!built)('orbinum-verify.wasm', () => {
    const requests = {
        paid: { proof: PAID_PROOF, ...BOB, value: PAID_VALUE.toString(), assetId: '0' },
        'wrong amount': { proof: PAID_PROOF, ...BOB, value: '1', assetId: '0' },
        'another payee': { proof: PAID_PROOF, ...ALICE, value: '1', assetId: '0' },
        'wrong key': { proof: WRONG_KEY_PROOF, ...BOB, value: '1', assetId: '0' },
    };
    for (const [name, request] of Object.entries(requests)) {
        it(`${name}: same answer as the TypeScript`, async () => {
            expect(await run(JSON.stringify(request))).toEqual(handle(request));
        });
    }

    it('answers garbage with an error, not a crash', async () => {
        expect(await run('{nope')).toEqual({ error: 'input is not JSON' });
        expect(await run('[1,2]')).toEqual({ error: 'input must be a JSON object' });
        expect(await run('['.repeat(8000) + ']'.repeat(8000))).toEqual({
            error: 'input nests deeper than 8',
        });
    });
});
