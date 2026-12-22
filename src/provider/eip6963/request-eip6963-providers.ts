import { createPageEvent } from '../page';
import { getPageWindow, timeoutMs } from '../page';
import type { PageEvent } from '../page';
import type { Eip6963ProviderDetail } from './eip6963-provider-detail';
import { EIP6963_ANNOUNCE_PROVIDER } from './eip6963-announce-provider';
import { EIP6963_REQUEST_PROVIDER } from './eip6963-request-provider';
import { isEip6963ProviderDetail } from './is-eip6963-provider-detail';

/**
 * Every wallet that announces itself within `timeoutMs`, one per `uuid`: the FIRST
 * announcement of each, copied and frozen before it is checked, so a later script re-announcing a uuid, or
 * changing an announcement's fields after the check, cannot swap what the dapp gets.
 *
 * Asks with `eip6963:requestProvider` and listens for the answers. Wallets answer
 * synchronously, so the default wait is short; it exists for a wallet whose script
 * loads after the dapp's. Off-page, the honest answer is none; a `timeoutMs` a timer cannot honour throws. Discovery is not
 * authenticated: any script on the page can announce any name and `rdns`.
 *
 * SAFETY: in `snapshot`, `detail` is a non-null object when it is destructured as one
 * with optional `info` and `provider`, both typed `unknown`.
 *
 * SAFETY: in `snapshot`, `info` is a non-null object when it is read as a
 * `Record<string, unknown>`; the copied fields stay `unknown` until
 * `isEip6963ProviderDetail` checks the frozen copy, and a throwing getter is caught by
 * the listener.
 */
const snapshot = (detail: unknown): unknown => {
    if (typeof detail !== 'object' || detail === null) return null;
    const { info, provider } = detail as { info?: unknown; provider?: unknown };
    if (typeof info !== 'object' || info === null) return null;
    const { uuid, name, icon, rdns } = info as Record<string, unknown>;
    return Object.freeze({ info: Object.freeze({ uuid, name, icon, rdns }), provider });
};

export async function requestEip6963Providers(
    options: { timeoutMs?: number } = {}
): Promise<Eip6963ProviderDetail[]> {
    const wait = timeoutMs(options.timeoutMs, 200);
    const page = getPageWindow();
    if (page === null) return [];
    const found = new Map<string, Eip6963ProviderDetail>();
    const onAnnounce = (event: PageEvent) => {
        try {
            const copy = snapshot(event.detail);
            if (!isEip6963ProviderDetail(copy)) return;
            if (!found.has(copy.info.uuid)) found.set(copy.info.uuid, copy);
        } catch {
            return;
        }
    };
    page.addEventListener(EIP6963_ANNOUNCE_PROVIDER, onAnnounce);
    try {
        page.dispatchEvent(createPageEvent(EIP6963_REQUEST_PROVIDER));
        await new Promise((resolve) => setTimeout(resolve, wait));
    } finally {
        page.removeEventListener(EIP6963_ANNOUNCE_PROVIDER, onAnnounce);
    }
    return [...found.values()];
}
