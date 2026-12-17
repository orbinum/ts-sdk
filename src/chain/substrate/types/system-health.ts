/** The node's peer count and sync status (`system_health`). */
export type SystemHealth = {
    peers: number;
    isSyncing: boolean;
    shouldHavePeers: boolean;
};
