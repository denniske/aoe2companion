import { fetchJson } from './util';
import { getHost } from '@nex/data';

export interface ISupportGoal {
    month: string;
    goalEur: number;
    totalEur: number;
    oneTimeEur: number;
    subscriptionEur: number;
    subscribers: number;
}

export interface ISupporter {
    id: number;
    /** null when the supporter chose to stay anonymous. */
    name: string | null;
    /** Only set once approved. */
    message: string | null;
    reply: string | null;
    repliedAt: string | null;
    date: string | null;
    kind: 'one_time' | 'subscription';
    activeSubscriber: boolean;
    /** Subscriptions only: which one, for the badge next to the name. */
    tier: 'supporter' | 'supporter_plus' | null;
}

export async function fetchSupportGoal(): Promise<ISupportGoal> {
    return await fetchJson(`${getHost('aoe2companion-support')}v2/support/goal`);
}

export async function fetchSupporters(): Promise<ISupporter[]> {
    const { supporters } = await fetchJson(`${getHost('aoe2companion-support')}v2/support/supporters`);
    return supporters;
}

/** Name and message for the purchase that is about to start; the sync after the purchase attaches them. */
export async function postSupportIntent(intent: { appUserId: string; productId: string; name?: string; message?: string; anonymous: boolean }) {
    return await fetchJson(`${getHost('aoe2companion-support')}v2/support/intent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(intent),
    });
}

/** Asks the backend to pull this app user's purchases from RevenueCat (after a purchase). */
export async function postSupportSync(appUserId: string) {
    return await fetchJson(`${getHost('aoe2companion-support')}v2/support/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appUserId }),
    });
}
