import { View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { faDiscord } from '@fortawesome/free-brands-svg-icons';
import { faAngleRight } from '@fortawesome/sharp-solid-svg-icons';
import { Card } from '@app/components/card';
import { Icon } from '@app/components/icon';
import { Text } from '@app/components/text';
import { useTranslation } from '@app/helper/translate';
import { openLink } from '@app/helper/url';

const DISCORD_INVITE = 'gCunWKx';
const DISCORD_BLURPLE = '#5865F2';
const DISCORD_URL = `https://discord.com/invite/${DISCORD_INVITE}`;

/** Member and online counts from Discord's public invite API, which allows browser requests. */
function useDiscordCounts() {
    return useQuery({
        queryKey: ['discord', 'invite', DISCORD_INVITE],
        queryFn: async () => {
            const res = await fetch(`https://discord.com/api/v10/invites/${DISCORD_INVITE}?with_counts=true`);
            if (!res.ok) throw new Error(`Discord invite ${res.status}`);
            const data = await res.json();
            return { members: data.approximate_member_count as number, online: data.approximate_presence_count as number };
        },
        staleTime: 10 * 60 * 1000,
        retry: false,
    });
}

/** The help entry of the More menu: our Discord server, with how many people are in it. */
export function DiscordCard() {
    const getTranslation = useTranslation();
    const { data: counts } = useDiscordCounts();

    return (
        <Card onPress={() => openLink(DISCORD_URL)} className="gap-3">
            <View className="w-12 h-12 rounded-full items-center justify-center" style={{ backgroundColor: DISCORD_BLURPLE }}>
                <Icon icon={faDiscord} color="white" size={24} />
            </View>
            <View className="flex-1 gap-0.5">
                <Text variant="header-sm">{getTranslation('more.discord.title')}</Text>
                <Text variant="body-sm" color="subtle">
                    {getTranslation('more.discord.description')}
                </Text>
                {!!counts && (
                    <View className="flex-row items-center gap-3 mt-0.5">
                        <Text variant="label-sm" color="subtle">
                            {getTranslation('more.discord.members', { count: counts.members })}
                        </Text>
                        <View className="flex-row items-center gap-1">
                            <View className="w-2 h-2 rounded-full bg-green-500" />
                            <Text variant="label-sm" color="subtle">
                                {getTranslation('more.discord.online', { count: counts.online })}
                            </Text>
                        </View>
                    </View>
                )}
            </View>
            <Icon icon={faAngleRight} color="brand" size={20} />
        </Card>
    );
}
