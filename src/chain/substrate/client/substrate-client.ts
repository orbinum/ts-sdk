import { Binary, type PolkadotClient, type TxFinalizedPayload } from 'polkadot-api';
import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import { isHexOfLength } from '../../../foundation';
import type { TxResult } from '../../client/types';
import { signAndSubmitTx } from '../../tx/submit/sign-and-submit-tx';
import type { SubmitOptions } from '../../tx/options';
import type { UnsafeTx } from '../../tx/unsafe';
import { assertNotSignedSpend } from '../../pallet/shielded-pool/calls/unsigned-only';
import { genesisGuarded } from '../../tx/submit/genesis-guarded';
import { jsonRpcBatch, wsUrlToHttp } from '../../rpc/http';
import type { JsonRpcCall } from '../../rpc/http';
import { RuntimeDecoders } from '../decoders';
import type { DynamicBuilder, ExtrinsicDecoder } from '../decoders';
import {
    getBlock,
    getBlockHash,
    getChainInfo,
    getGenesisHash,
    getHealth,
    getNodeVersion,
    queryBlockEvents,
} from '../reads';
import type { BlockInfo, ChainInfo, EventRecord, SystemHealth } from '../types';
import { connectPapi } from './connect-papi';
import type { SubstrateConnectOptions } from './substrate-connect-options';

/**
 * A polkadot-api (PAPI) client, wrapped: raw JSON-RPC (Orbinum's custom `privacy_*`,
 * `ismp_*`…), HTTP batches, block and event reads decoded under each
 * block's runtime, untyped transaction building and submission. A facade over the
 * functions it calls. `connect` opens a WebSocket client this instance owns; `adopt`
 * wraps one the caller already has (a dapp's own connection, a test mock), which
 * `destroy` then leaves running, and which has an HTTP endpoint for `batchRequest`
 * only if one is passed. `hasInflightTx` is true while a submit tracked by `trackTx`
 * (this class's promise-based submits and every pallet module's) awaits finalization,
 * so a connection manager can defer destroying the client: killing the socket
 * mid-submit rejects a tx that may still land. A bare `submitAndWatch` is not tracked,
 * and `signAndSubmit` refuses a shielded-pool spend.
 *
 * The client pins its chain: the genesis `expectedGenesis` names (a node serving another
 * chain is refused at `connect`, and at the first submit when adopted), else the node's
 * own, read once. `submitSigned` and `signAndSubmit` hand the signer only transactions for
 * that chain, so a node that resets or is swapped under a running session gets no
 * signature valid elsewhere.
 */
export class SubstrateClient {
    private constructor(
        private readonly _papi: PolkadotClient,
        private readonly _httpUrl: string | null,
        private readonly _owned: boolean,
        private readonly _expectedGenesis: string | undefined
    ) {}

    private _genesis: Promise<string> | null = null;

    private readonly _decoders = new RuntimeDecoders(
        (method, params) => this.request(method, params),
        () => this._papi.getMetadata('best')
    );
    private _inflightTxCount = 0;

    static async connect(
        wsUrl: string,
        timeoutMs = 15_000,
        options: SubstrateConnectOptions = {}
    ): Promise<SubstrateClient> {
        const client = new SubstrateClient(
            await connectPapi(wsUrl, timeoutMs, options),
            wsUrlToHttp(wsUrl),
            true,
            options.expectedGenesis
        );
        try {
            await client.chainGenesis();
        } catch (e) {
            client.destroy();
            throw e;
        }
        return client;
    }

    static adopt(
        papi: PolkadotClient,
        httpUrl?: string,
        expectedGenesis?: string
    ): SubstrateClient {
        return new SubstrateClient(papi, httpUrl ?? null, false, expectedGenesis);
    }

    /**
     * The genesis this client signs for, lowercase: `expectedGenesis` once the node is
     * seen to serve it, else the node's own, read once. Rejects, and asks again next
     * time, when the node cannot be read or serves another chain.
     */
    chainGenesis(): Promise<string> {
        this._genesis ??= this.readChainGenesis().catch((e: unknown) => {
            this._genesis = null;
            throw e;
        });
        return this._genesis;
    }

    private async readChainGenesis(): Promise<string> {
        const served = await getGenesisHash(this);
        if (typeof served !== 'string' || !isHexOfLength(served, 32)) {
            throw new Error('The node did not answer a genesis hash.');
        }
        const expected = this._expectedGenesis;
        if (expected !== undefined && served.toLowerCase() !== expected.toLowerCase()) {
            throw new Error(`The node serves another chain (genesis ${served}).`);
        }
        return served.toLowerCase();
    }

    /** `signAndSubmitTx`, tracked, with the signer held to `chainGenesis`. */
    async submitSigned(
        tx: UnsafeTx,
        signer: SubstrateSigner,
        options?: SubmitOptions
    ): Promise<TxResult> {
        return this.trackTx(
            this.chainGenesis().then((expectedGenesis) =>
                signAndSubmitTx(tx, signer, expectedGenesis, options)
            )
        );
    }

    get hasInflightTx(): boolean {
        return this._inflightTxCount > 0;
    }

    async trackTx<T>(p: Promise<T>): Promise<T> {
        this._inflightTxCount++;
        try {
            return await p;
        } finally {
            this._inflightTxCount--;
        }
    }

    async request<T>(method: string, params: unknown[] = []): Promise<T> {
        return this._papi._request<T, unknown[]>(method, params);
    }

    async batchRequest<T extends unknown[]>(calls: JsonRpcCall[]): Promise<T> {
        if (!this._httpUrl) {
            throw new Error(
                'batchRequest needs an HTTP RPC endpoint; pass one to SubstrateClient.adopt()'
            );
        }
        return jsonRpcBatch<T>(this._httpUrl, calls);
    }

    getChainInfo(): Promise<ChainInfo> {
        return getChainInfo(this);
    }

    getHealth(): Promise<SystemHealth> {
        return getHealth(this);
    }

    getNodeVersion(): Promise<string> {
        return getNodeVersion(this);
    }

    getGenesisHash(): Promise<string> {
        return getGenesisHash(this);
    }

    getBlockHash(blockNumber: number): Promise<string | null> {
        return getBlockHash(this, blockNumber);
    }

    getBlock(hashOrNumber: string | number): Promise<BlockInfo | null> {
        return getBlock(this, hashOrNumber);
    }

    queryBlockEvents(blockHash: string): Promise<EventRecord[] | null> {
        return queryBlockEvents(this, blockHash);
    }

    get polkadotClient(): PolkadotClient {
        return this._papi;
    }

    get blocks$(): PolkadotClient['blocks$'] {
        return this._papi.blocks$;
    }

    getBlockHeader(
        ...args: Parameters<PolkadotClient['getBlockHeader']>
    ): ReturnType<PolkadotClient['getBlockHeader']> {
        return this._papi.getBlockHeader(...args);
    }

    get unsafe() {
        return this._papi.getUnsafeApi();
    }

    async txFromCallData(callData: Uint8Array) {
        return this._papi.getUnsafeApi().txFromCallData(callData);
    }

    async submit(signedHex: string): Promise<TxFinalizedPayload> {
        return this.trackTx(this._papi.submit(Binary.fromHex(signedHex)));
    }

    submitAndWatch(signedHex: string): ReturnType<PolkadotClient['submitAndWatch']> {
        return this._papi.submitAndWatch(Binary.fromHex(signedHex));
    }

    async submitUnsignedAndWatch(bareTx: Uint8Array): Promise<TxFinalizedPayload> {
        return this.trackTx(this._papi.submit(bareTx));
    }

    async signAndSubmit(
        callData: Uint8Array,
        signer: SubstrateSigner
    ): Promise<TxFinalizedPayload> {
        const tx = await this.txFromCallData(callData);
        assertNotSignedSpend(tx);
        const expected = await this.chainGenesis();
        return this.trackTx(tx.createAndSubmit(genesisGuarded(signer, expected)));
    }

    destroy(): void {
        if (this._owned) this._papi.destroy();
    }

    async getDynamicBuilder(blockHash?: string): Promise<DynamicBuilder> {
        return this._decoders.builder(blockHash);
    }

    async getExtrinsicDecoder(blockHash?: string): Promise<ExtrinsicDecoder> {
        return this._decoders.extrinsic(blockHash);
    }
}
