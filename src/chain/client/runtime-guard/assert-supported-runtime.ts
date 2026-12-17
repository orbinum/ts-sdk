import type { SubstrateClient } from '../../substrate/client';
import type { RawRuntimeVersion } from '../../substrate/types';
import { MIN_SPEC_VERSION } from './min-spec-version';

/** Throws unless the node runs `MIN_SPEC_VERSION` or later. */
export async function assertSupportedRuntime(
    substrate: Pick<SubstrateClient, 'request'>
): Promise<void> {
    const { specVersion } = await substrate.request<RawRuntimeVersion>(
        'state_getRuntimeVersion',
        []
    );
    if (!(specVersion >= MIN_SPEC_VERSION)) {
        throw new Error(
            `Unsupported runtime: spec ${specVersion}, this SDK needs spec ${MIN_SPEC_VERSION} or later`
        );
    }
}
