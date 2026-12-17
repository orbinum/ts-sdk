import { getDynamicBuilder, getLookupFn } from '@polkadot-api/metadata-builders';
import { decAnyMetadata, unifyMetadata } from '@polkadot-api/substrate-bindings';
import { getExtrinsicDecoder } from '@polkadot-api/tx-utils';
import type { DynamicBuilder } from './dynamic-builder';
import type { ExtrinsicDecoder } from './extrinsic-decoder';

/** One runtime's decoders, each built from its metadata on first use: most callers need only one. */
export class Runtime {
    private _builder: DynamicBuilder | null = null;
    private _extrinsic: ExtrinsicDecoder | null = null;

    constructor(private readonly metadata: Uint8Array) {}

    get builder(): DynamicBuilder {
        this._builder ??= getDynamicBuilder(
            getLookupFn(unifyMetadata(decAnyMetadata(this.metadata)))
        );
        return this._builder;
    }

    get extrinsic(): ExtrinsicDecoder {
        this._extrinsic ??= getExtrinsicDecoder(this.metadata);
        return this._extrinsic;
    }
}
