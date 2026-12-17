/**
 * The state machine as a decoded block event carries it, a SCALE enum. `Relay` is the
 * only struct-like variant, and both its fields are the identity: the same para id
 * under another relay is another chain.
 */
export type StateMachineEnum =
    | { type: 'Evm'; value: number }
    | { type: 'Polkadot'; value: number }
    | { type: 'Kusama'; value: number }
    | { type: 'Substrate'; value: string }
    | { type: 'Tendermint'; value: string }
    | { type: 'Relay'; value: { relay: string; para_id: number } };
