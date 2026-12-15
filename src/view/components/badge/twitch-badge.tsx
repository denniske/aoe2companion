import { PressableOpacity } from '@app/components/pressable-opacity';
import { StyleSheet } from 'react-native';
import React from 'react';
import { createStylesheet } from '../../../theming-new';
import Badge from './badge';
import { twitchLive } from '../../../api/following';
import { openLink } from '../../../helper/url';
import { useQuery } from '@tanstack/react-query';
import { IPlayerNew } from '@app/api/helper/api.types';
import { MyText } from '@app/view/components/my-text';
import { Icon } from '@app/components/icon';
import { faTwitch } from '@fortawesome/free-brands-svg-icons';
import { useTranslation } from '@app/helper/translate';

interface Props {
    channel?: string;
    channelUrl?: string;
    condensed?: boolean;
}

export default function TwitchBadge(props: Props) {
    const getTranslation = useTranslation();
    const { channelUrl, channel, condensed } = props;

    const { data: playerTwitchLive } = useQuery({
        queryKey: ['twitch-live', channel],
        queryFn: () => twitchLive(channel!),
        enabled: !!channel,
    });

    if (!channel || !channelUrl) return null;

    let label: string;
    let content: string;
    if (condensed) {
        label = '';
        content = playerTwitchLive?.viewer_count ? `` : '';
    } else {
        label = 'Twitch';
        content = playerTwitchLive?.viewer_count
            ? getTranslation('badge.watching', { n: playerTwitchLive.viewer_count })
            : '';
    }

    return (
        <PressableOpacity onPress={() => openLink(channelUrl)}>
            <Badge
                label={label}
                labelColor="#6441a5"
                content={content}
                contentColor="#333638"
                logoIcon={faTwitch}
                logoColor="accent-[#FFFFFF]"
                dot={!!playerTwitchLive?.viewer_count && !condensed}
            />
        </PressableOpacity>
    );
}

const useStyles = createStylesheet((theme) => StyleSheet.create({}));


export function ProfileLive({ data }: { data: IPlayerNew }) {
    const styles = useStyles();
    const { socialTwitchChannel, socialTwitchChannelUrl } = data;

    const { data: playerTwitchLive } = useQuery({
        queryKey: ['twitch-live', socialTwitchChannel],
        queryFn: () => twitchLive(socialTwitchChannel),
        enabled: !!socialTwitchChannel,
    });

    if (!playerTwitchLive || !socialTwitchChannel || !socialTwitchChannelUrl) {
        return <MyText />;
    }

    // const socialTwitchChannelUrl = "https://twitch.tv/example";
    // const playerTwitchLive = {
    //     type: 'live',
    //     viewer_count: 10,
    // }

    return (
        <MyText onPress={() => openLink(socialTwitchChannelUrl)}>
            {playerTwitchLive?.type === 'live' && (
                <>
                    <MyText style={{ color: '#e91a16' }}> ● </MyText>
                    <MyText>{playerTwitchLive.viewer_count} </MyText>
                    {/* The icon sits inside a sentence: as a plain svg it becomes a
                        block box on web and breaks the line before and after it. */}
                    <Icon icon={faTwitch} size={12} className="inline-block align-middle" />
                    <MyText> </MyText>
                </>
            )}
        </MyText>
    );
}
