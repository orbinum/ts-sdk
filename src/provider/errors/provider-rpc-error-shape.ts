/** A provider error as it crosses a message channel: a class does not survive `postMessage`. */
export interface ProviderRpcErrorShape {
    code: number;
    message: string;
    data?: unknown;
}
