import { fromHex } from '../../../foundation';
import type { RawRuntimeVersion } from '../types';
import type { DynamicBuilder } from './dynamic-builder';
import type { ExtrinsicDecoder } from './extrinsic-decoder';
import { retryable } from './retryable';
import { Runtime } from './runtime';

const SPEC_CACHE_LIMIT = 4096;
const RUNTIME_CACHE_LIMIT = 16;

type Rpc = <T>(method: string, params: unknown[]) => Promise<T>;

/**
 * SCALE decoders built from a runtime's metadata, cached per runtime. A block must be
 * decoded with the metadata of the runtime it executed under: a call or event whose
 * shape changed in an upgrade misdecodes, or fails, under any other. Metadata is
 * fetched once per `spec_version` over plain RPC (PAPI's chainHead serves only pinned,
 * recent blocks); `connectedMetadata` gives the runtime the client connected under. A
 * block's spec is remembered by hash (a hash never changes runtime; the map resets at
 * 4096), and at most 16 runtimes stay decoded, the oldest dropped past that, so a node
 * claiming one runtime per block cannot grow this without bound.
 */
export class RuntimeDecoders {
    private _connected: Promise<Runtime> | null = null;
    private readonly _bySpec = new Map<number, Promise<Runtime>>();
    private readonly _specOfBlock = new Map<string, number>();

    constructor(
        private readonly rpc: Rpc,
        private readonly connectedMetadata: () => Promise<Uint8Array>
    ) {}

    async builder(blockHash?: string): Promise<DynamicBuilder> {
        return (await this.runtime(blockHash)).builder;
    }

    async extrinsic(blockHash?: string): Promise<ExtrinsicDecoder> {
        return (await this.runtime(blockHash)).extrinsic;
    }

    private runtime(blockHash?: string): Promise<Runtime> {
        if (!blockHash) {
            this._connected ??= retryable(
                this.connectedMetadata().then((m) => new Runtime(m)),
                () => {
                    this._connected = null;
                }
            );
            return this._connected;
        }
        return this.runtimeAt(blockHash);
    }

    private async runtimeAt(blockHash: string): Promise<Runtime> {
        const spec = await this.specOf(blockHash);
        let runtime = this._bySpec.get(spec);
        if (!runtime) {
            if (this._bySpec.size >= RUNTIME_CACHE_LIMIT) {
                const oldest = this._bySpec.keys().next().value;
                if (oldest !== undefined) this._bySpec.delete(oldest);
            }
            runtime = retryable(
                this.rpc<string>('state_getMetadata', [blockHash]).then(
                    (hex) => new Runtime(fromHex(hex as `0x${string}`))
                ),
                () => this._bySpec.delete(spec)
            );
            this._bySpec.set(spec, runtime);
        }
        return runtime;
    }

    private async specOf(blockHash: string): Promise<number> {
        const known = this._specOfBlock.get(blockHash);
        if (known !== undefined) return known;
        const { specVersion } = await this.rpc<RawRuntimeVersion>('state_getRuntimeVersion', [
            blockHash,
        ]);
        if (this._specOfBlock.size >= SPEC_CACHE_LIMIT) this._specOfBlock.clear();
        this._specOfBlock.set(blockHash, specVersion);
        return specVersion;
    }
}
