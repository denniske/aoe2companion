import { Image } from '@/src/components/uniwind/image';
import { useTournamentPlayer } from '@app/api/tournaments';
import { Card } from '@app/components/card';
import { Icon } from '@app/components/icon';
import { Text } from '@app/components/text';
import { useTranslation } from '@app/helper/translate';
import { useProfileFast } from '@app/queries/all';
import { faAngleRight } from '@fortawesome/sharp-solid-svg-icons';
import React, { useState } from 'react';
import { View } from 'react-native';

import { formatWinnings, TournamentPlayerPopup } from './player-popup';

/**
 * A verified player's Liquipedia facts on their profile; pressing it opens the popup with the biography. Renders
 * nothing for everyone else.
 */
export const TournamentPlayerCard: React.FC<{ profileId: number; className?: string }> = ({ profileId, className }) => {
    const getTranslation = useTranslation();
    const [isPopupVisible, setIsPopupVisible] = useState(false);
    const { data: profile } = useProfileFast(profileId);
    const liquipediaId = profile?.verified ? profile.socialLiquipedia : undefined;
    const { data: player } = useTournamentPlayer(liquipediaId);

    if (!profile || !liquipediaId || !player) return null;

    const facts = [
        { label: getTranslation('tournaments.player.name'), value: player.fullName },
        { label: getTranslation('tournaments.player.age'), value: player.age?.toString() },
        { label: getTranslation('tournaments.player.totalwinnings'), value: formatWinnings(player.totalWinnings) },
        { label: getTranslation('tournaments.player.yearsactive'), value: player.yearsActive },
        { label: getTranslation('tournaments.player.team'), value: player.team },
    ].filter((fact) => !!fact.value);

    if (facts.length === 0) return null;

    return (
        <View className={className}>
            <Card onPress={() => setIsPopupVisible(true)} className="gap-4">
                {!!player.image && (
                    <Image
                        source={{ uri: player.image }}
                        style={{ width: 72, aspectRatio: 0.75, borderRadius: 6 }}
                        contentFit="cover"
                        contentPosition="top"
                    />
                )}
                <View className="flex-1 flex-row flex-wrap gap-y-2">
                    {facts.map(({ label, value }, i) => (
                        // Two per row on a phone; a last one on its own gets the whole row.
                        <View key={label} className={`${i % 2 === 0 && i === facts.length - 1 ? 'w-full' : 'w-1/2'} md:w-auto md:flex-1 pr-2`}>
                            <Text variant="body-xs" color="subtle" numberOfLines={1}>
                                {label}
                            </Text>
                            <Text variant="label-sm" numberOfLines={1}>
                                {value}
                            </Text>
                        </View>
                    ))}
                </View>
                <Icon icon={faAngleRight} color="brand" size={20} />
            </Card>
            <TournamentPlayerPopup id={liquipediaId} title={profile.name} isActive={isPopupVisible} onClose={() => setIsPopupVisible(false)} />
        </View>
    );
};
