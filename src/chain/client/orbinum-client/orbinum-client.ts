import { CryptoPrecompiles, EvmClient, EvmExplorer } from '../../evm';
import { AccountKeysModule } from '../../pallet/account-keys';
import { BalancesModule } from '../../pallet/balances';
import { EvmPalletModule } from '../../pallet/evm';
import { IsmpModule } from '../../pallet/ismp';
import { ShieldedPoolModule } from '../../pallet/shielded-pool';
import { StakingModule } from '../../pallet/staking/direct';
import { NominationPoolsModule } from '../../pallet/staking/pools';
import { PrivateStakingModule } from '../../pallet/staking/private';
import { ZkVerifierModule } from '../../pallet/zk-verifier';
import { ChainModule, PrivacyModule } from '../../rpc';
import type { SubstrateClient } from '../../substrate/client';
import type { OrbinumClientConfig } from '../types';
import { openEvm } from './open-evm';
import { openSubstrate } from './open-substrate';

/**
 * One connection to an Orbinum node, with every protocol module hanging off it.
 * Built once and held: the modules share one transport, so a second client means a
 * second WebSocket and two views of chain state that can disagree; an application that
 * manages its own PAPI connection passes it as `papi`. It has no heartbeat and no
 * reconnection (a dropped connection surfaces only as failing requests), so anything
 * long-lived prefers `OrbinumClientProvider`. `substrate` is the shared transport, for
 * RPC this SDK does not wrap. `evm`, `evmExplorer` and the `precompiles` group (the
 * cryptographic ones) are null when `evmRpc` was not configured, so a caller checks
 * once; the pool is reached only through `shieldedPool`: a shield signed by any key,
 * an Ethereum one included, and spends unsigned.
 * `zkVerifier` reads how many proofs each STARK statement checked (the post-quantum
 * verifier has no keys to list); `ismp` is read-only, dispatching being a
 * root-only extrinsic here. `accountKeys` binds post-quantum keys to accounts and reads
 * them, and the switch that turns classical signatures off; `evmPallet` calls and deploys
 * on the EVM through signed extrinsics, so a post-quantum key reaches it too. `connect` throws when the node does not answer in time or
 * runs a runtime older than `MIN_SPEC_VERSION`; `destroy` leaves an adopted `papi`
 * client running, since it belongs to the caller.
 *
 *     const client = await OrbinumClient.connect({ substrateWs: 'ws://localhost:9944' });
 *     const stats = await client.privacy.getPoolStats();
 *     client.destroy();
 */
export class OrbinumClient {
    readonly substrate: SubstrateClient;
    readonly evm: EvmClient | null;
    readonly evmExplorer: EvmExplorer | null;
    readonly shieldedPool: ShieldedPoolModule;
    readonly balances: BalancesModule;
    readonly staking: StakingModule;
    readonly pools: NominationPoolsModule;
    readonly privateStaking: PrivateStakingModule;
    readonly privacy: PrivacyModule;
    readonly chain: ChainModule;
    readonly zkVerifier: ZkVerifierModule;
    readonly ismp: IsmpModule;
    readonly accountKeys: AccountKeysModule;
    readonly evmPallet: EvmPalletModule;
    readonly precompiles: {
        crypto: CryptoPrecompiles;
    } | null;

    private constructor(substrate: SubstrateClient, evm: EvmClient | null) {
        this.substrate = substrate;
        this.evm = evm;
        this.evmExplorer = evm ? new EvmExplorer(evm) : null;
        this.shieldedPool = new ShieldedPoolModule(substrate);
        this.balances = new BalancesModule(substrate);
        this.staking = new StakingModule(substrate);
        this.pools = new NominationPoolsModule(substrate);
        this.privateStaking = new PrivateStakingModule(substrate);
        this.privacy = new PrivacyModule(substrate);
        this.chain = new ChainModule(substrate);
        this.zkVerifier = new ZkVerifierModule(substrate);
        this.ismp = new IsmpModule(substrate);
        this.accountKeys = new AccountKeysModule(substrate);
        this.evmPallet = new EvmPalletModule(substrate);
        this.precompiles = evm
            ? {
                  crypto: new CryptoPrecompiles(evm),
              }
            : null;
    }

    static async connect(config: OrbinumClientConfig): Promise<OrbinumClient> {
        const substrate = await openSubstrate(config);
        return new OrbinumClient(substrate, openEvm(config, substrate));
    }

    destroy(): void {
        this.substrate.destroy();
    }
}
