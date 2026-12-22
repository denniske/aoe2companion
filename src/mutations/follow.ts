import { useMutation, useQueryClient } from '@tanstack/react-query';
import { followV2, IAccount } from '@app/api/account';
import { produce } from 'immer';
import { uniqBy } from 'lodash';

const QUERY_KEY_ACCOUNT = () => ['account'];

export const useFollowMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['follow'],
        mutationFn: followV2,
        onMutate: async ({ profileIds, subscribed = true }) => {
            const allQueries = queryClient.getQueryCache().findAll();
            if (allQueries.length === 0) {
                throw new Error('No queries found in the cache. Did you do HMR?');
            }

            await queryClient.cancelQueries({ queryKey: QUERY_KEY_ACCOUNT() });
            const previousAccount = queryClient.getQueryData(QUERY_KEY_ACCOUNT());

            const newAccount = produce(previousAccount, (draft: IAccount) => {
                // Update the subscription state for players that are already followed...
                draft.followedPlayers.forEach((p) => {
                    if (profileIds.includes(p.profileId)) {
                        p.subscribed = subscribed;
                    }
                });
                // ...and add any newly followed players.
                draft.followedPlayers.push(...profileIds.map((profileId) => ({ profileId, subscribed })));
                draft.followedPlayers = uniqBy(draft.followedPlayers, (p) => p.profileId);
            });

            queryClient.setQueryData(QUERY_KEY_ACCOUNT(), newAccount);

            return { previousAccount, profileIds };
        },
        onError: (err, _variables, context) => {
            queryClient.setQueryData(QUERY_KEY_ACCOUNT(), context?.previousAccount);
        },
        onSettled: async () => {
            if ((queryClient.isMutating({ mutationKey: ['follow'] }) + queryClient.isMutating({ mutationKey: ['unfollow'] })) === 1) {
                await queryClient.invalidateQueries({ queryKey: QUERY_KEY_ACCOUNT(), refetchType: 'all' });
            }
        },
    });
}
