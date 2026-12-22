import { getHost } from '@nex/data';
import { appConfig } from '@nex/dataset';
import { useQuery } from '@tanstack/react-query';
import { getJson } from './helper/util';

import { ITwitchChannel } from './following';

export const useLiveTwitchAccounts = () => {
    const { data: liveTwitchAccounts, ...rest } = useQuery({
        queryKey: ['twitch', 'all'],
        queryFn: async () => {
            const url = getHost('aoe2companion-api') + `twitch/live?game=${appConfig.game === 'aoe2' ? '13389' : '498482'}`;

            const data = await getJson<unknown>(url);
            return (Array.isArray(data) ? data : []) as ITwitchChannel[];
        },
        staleTime: 1000 * 60 * 5,
        refetchOnWindowFocus: true,
    });

    return { ...rest, liveTwitchAccounts };
};

/** Tells whether a player's Twitch channel is streaming the game right now. */
export const useIsLiveOnTwitch = () => {
    const { liveTwitchAccounts } = useLiveTwitchAccounts();
    const liveChannels = new Set(liveTwitchAccounts?.map((twitch) => twitch.user_login));

    // Twitch logins are lowercase, the stored channel is not always.
    return (channel?: string) => !!channel && liveChannels.has(channel.toLowerCase());
};
