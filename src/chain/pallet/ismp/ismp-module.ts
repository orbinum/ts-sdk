import type { SubstrateClient } from '../../substrate/client';
import {
    ismpChallengePeriod,
    ismpChannelHeight,
    ismpChildTrieProof,
    ismpEvents,
    ismpLatestHeight,
    ismpRequests,
    ismpResponses,
} from './rpc';
import type { ChannelHeight, IsmpRequest, StateMachineQuery } from './types';

/** The `ismp_*` RPCs bound to one client: a facade over the `ismp…` functions. */
export class IsmpModule {
    constructor(private readonly substrate: SubstrateClient) {}

    latestHeight(query: StateMachineQuery): Promise<bigint | null> {
        return ismpLatestHeight(this.substrate, query);
    }

    challengePeriod(query: StateMachineQuery): Promise<bigint | null> {
        return ismpChallengePeriod(this.substrate, query);
    }

    requests(commitments: string[]): Promise<IsmpRequest[]> {
        return ismpRequests(this.substrate, commitments);
    }

    responses(commitments: string[]): Promise<unknown[]> {
        return ismpResponses(this.substrate, commitments);
    }

    events(from: number, to: number): Promise<Record<string, unknown[]>> {
        return ismpEvents(this.substrate, from, to);
    }

    childTrieProof(height: number, keys: string[]): Promise<Uint8Array | null> {
        return ismpChildTrieProof(this.substrate, height, keys);
    }

    channelHeight(query: StateMachineQuery): Promise<ChannelHeight | null> {
        return ismpChannelHeight(this.substrate, query);
    }
}
