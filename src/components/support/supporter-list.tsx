import { useQuery } from '@tanstack/react-query';
import { View } from 'react-native';
import { fetchSupporters, ISupporter } from '@app/api/support';
import { Text } from '@app/components/text';
import { Image } from '@app/components/uniwind/image';
import { Icon } from '@app/components/icon';
import { useTranslation } from '@app/helper/translate';
import { dataset } from '@nex/dataset';
import { faCrown, faHeart, faMugHot } from '@fortawesome/sharp-solid-svg-icons';

export const supportersQueryKey = ['support', 'supporters'];

export function useSupporters() {
    return useQuery({
        queryKey: supportersQueryKey,
        queryFn: fetchSupporters,
        staleTime: 60 * 1000,
    });
}

function formatDate(date: string | null) {
    return date ? new Date(date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : null;
}

/**
 * Supporters, newest first.
 * - `names` (about page): just the names, anonymous ones summed up as "+ N anonymous supporters".
 * - `feed` (support page): a box per supporter, like Buy Me a Coffee: who bought a coffee or became a
 *   supporter, their message if they left one, and the developer's reply.
 */
export function SupporterList({ variant }: { variant: 'names' | 'feed' }) {
    const getTranslation = useTranslation();
    const { data: supporters } = useSupporters();

    if (!supporters) {
        return null;
    }

    if (variant === 'feed') {
        return (
            <View className="w-full max-w-xl gap-y-3">
                {supporters.map((supporter) => (
                    <SupporterBox key={supporter.id} supporter={supporter} />
                ))}
            </View>
        );
    }

    const withName = supporters.filter((s) => s.name);
    const anonymousCount = supporters.length - withName.length;
    // Everyone once, however often they supported; an active subscription wins, for its badge.
    const named = withName.filter((s) => {
        const same = withName.filter((other) => other.name === s.name);
        return s === (same.find((other) => other.activeSubscriber) ?? same[0]);
    });

    return (
        <View className="w-full max-w-xl items-center gap-y-1">
            {named.map((supporter) => (
                <View key={supporter.id} className="flex-row items-center justify-center gap-1.5">
                    <Text>{supporter.name}</Text>
                    <SubscriberBadge supporter={supporter} />
                </View>
            ))}
            {anonymousCount > 0 && (
                <Text align="center">
                    + {anonymousCount} {getTranslation('about.anonymoussupporters')}
                </Text>
            )}
        </View>
    );
}

/** Heart for a current supporter, crown for a super supporter; nothing once the subscription ended. */
function SubscriberBadge({ supporter }: { supporter: ISupporter }) {
    if (!supporter.activeSubscriber) return null;
    return (
        <Icon icon={supporter.tier === 'supporter_plus' ? faCrown : faHeart} size={12} color="accent-gold-600 dark:accent-gold-400" />
    );
}

function SupporterBox({ supporter }: { supporter: ISupporter }) {
    const getTranslation = useTranslation();
    const date = formatDate(supporter.date);
    const subscription = supporter.kind === 'subscription';

    return (
        <View className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-blue-900 p-3 gap-2">
            <View className="flex-row items-center gap-2.5">
                <View className="w-8 h-8 rounded-full items-center justify-center bg-gold-100 dark:bg-gold-950">
                    <Icon icon={faMugHot} size={14} color="accent-gold-700 dark:accent-gold-400" />
                </View>
                <View className="flex-1 flex-row flex-wrap items-center gap-1.5">
                    <Text variant="header-xs">{supporter.name ?? getTranslation('support.anonymousname')}</Text>
                    <SubscriberBadge supporter={supporter} />
                    <Text color="subtle">{getTranslation(subscription ? 'support.feed.supporter' : 'support.feed.coffee')}</Text>
                </View>
                {!!date && (
                    <Text variant="body-sm" color="subtle">
                        {date}
                    </Text>
                )}
            </View>
            {!!supporter.message && <Text className="pl-10.5">{supporter.message}</Text>}
            {!!supporter.reply && (
                <View className="flex-row gap-2.5 pl-10.5">
                    <Image
                        source={dataset.appIconData}
                        className="w-6 h-6 rounded-full"
                        accessibilityLabel={getTranslation('support.reply')}
                    />
                    <Text className="flex-1 pt-0.5">{supporter.reply}</Text>
                </View>
            )}
        </View>
    );
}
