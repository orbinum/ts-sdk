import { createPageEvent } from '../page';
import { getPageWindow } from '../page';
import type { PageEvent } from '../page';
import type { Eip6963ProviderDetail } from './eip6963-provider-detail';
import { EIP6963_ANNOUNCE_PROVIDER } from './eip6963-announce-provider';
import { EIP6963_REQUEST_PROVIDER } from './eip6963-request-provider';
import { isEip6963ProviderDetail } from './is-eip6963-provider-detail';

const snapshot = (detail: Eip6963ProviderDetail): Eip6963ProviderDetail => {
    const { uuid, name, icon, rdns } = detail.info;
    return Object.freeze({
        info: Object.freeze({ uuid, name, icon, rdns }),
        provider: detail.provider,
    });
};

/**
 * Every wallet that announces itself within `timeoutMs`, one per `uuid`: the FIRST
 * announcement of each, copied and frozen, so a later script re-announcing a uuid, or
 * changing an announcement's fields after the check, cannot swap what the dapp gets.
 *
 * Asks with `eip6963:requestProvider` and listens for the answers. Wallets answer
 * synchronously, so the default wait is short; it exists for a wallet whose script
 * loads after the dapp's. Off-page, the honest answer is none. Discovery is not
 * authenticated: any script on the page can announce any name and `rdns`.
 */
export async function requestEip6963Providers(
    options: { timeoutMs?: number } = {}
): Promise<Eip6963ProviderDetail[]> {
    const page = getPageWindow();
    if (page === null) return [];
    const found = new Map<string, Eip6963ProviderDetail>();
    const onAnnounce = (event: PageEvent) => {
        try {
            const detail: unknown = event.detail;
            if (!isEip6963ProviderDetail(detail)) return;
            const copy = snapshot(detail);
            if (!found.has(copy.info.uuid)) found.set(copy.info.uuid, copy);
        } catch {
            return;
        }
    };
    page.addEventListener(EIP6963_ANNOUNCE_PROVIDER, onAnnounce);
    try {
        page.dispatchEvent(createPageEvent(EIP6963_REQUEST_PROVIDER));
        await new Promise((resolve) => setTimeout(resolve, options.timeoutMs ?? 200));
    } finally {
        page.removeEventListener(EIP6963_ANNOUNCE_PROVIDER, onAnnounce);
    }
    return [...found.values()];
}
