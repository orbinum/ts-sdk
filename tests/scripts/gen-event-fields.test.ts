import { afterEach, expect, it, vi } from 'vitest';

const generator = '../../scripts/gen-event-fields.mjs';

afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
});

it('reports the failing RPC method and HTTP status before parsing a gateway error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('Bad Gateway', { status: 502 })));
    await expect(import(generator)).rejects.toThrow('state_getRuntimeVersion: HTTP 502');
});

it('explains when the runtime returns None for metadata v15', async () => {
    vi.stubGlobal(
        'fetch',
        vi
            .fn()
            .mockResolvedValueOnce(Response.json({ result: { specVersion: 42 } }))
            .mockResolvedValueOnce(Response.json({ result: '0x00' }))
    );
    await expect(import(generator)).rejects.toMatchObject({
        message: 'runtime spec 42 does not support metadata v15',
    });
});
