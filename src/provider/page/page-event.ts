/** An event as a listener receives it: a `CustomEvent` carries `detail`. */
export interface PageEvent {
    readonly type: string;
    readonly detail?: unknown;
}
