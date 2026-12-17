/** `message`: a notification, such as an `eth_subscription` result. */
export interface ProviderMessage {
    readonly type: string;
    readonly data: unknown;
}
