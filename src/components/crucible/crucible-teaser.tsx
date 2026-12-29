import { useCrucibleWeeklies } from '@app/api/crucible';
import { CivIcon, MetaPlaceholder } from '@app/components/stats-overview/stats-ui';
import { TeaserCard } from '@app/components/stats-overview/stats-overview-cards';
import { Text } from '@app/components/text';
import { useTranslation } from '@app/helper/translate';
import { CountryImage } from '@app/view/components/country-image';
import React from 'react';
import { View } from 'react-native';
import { CrucibleBanner } from './crucible-ui';

/** The running week on the statistics overview, or the last one between two weeks. aoe4 only. */
export const CrucibleTeaser: React.FC = () => {
    const getTranslation = useTranslation();
    const { data, error } = useCrucibleWeeklies();
    const weekly = data?.weeklies.find((w) => w.active) ?? data?.weeklies[0];

    if (data && !weekly) return null;

    return (
        <TeaserCard
            title={getTranslation('statistics.crucible.title')}
            href="/statistics/crucible"
            linkLabel={getTranslation('statistics.crucible.fullBoards')}
        >
            {!weekly ? (
                <MetaPlaceholder error={error} />
            ) : (
                <View className="gap-4 md:flex-row">
                    {weekly.leaderboards.map((board) => (
                        <View key={board.leaderboardId} className="md:flex-1 gap-1">
                            <CrucibleBanner board={board} event={weekly} className="h-32" />
                            {board.players.map((player) => (
                                <View key={player.rank} className="flex-row items-center gap-2 py-1">
                                    <Text variant="label-sm" color="subtle" className="w-6">
                                        #{player.rank}
                                    </Text>
                                    <CivIcon civ={player.civImageUrl ? { civImageUrl: player.civImageUrl } : undefined} />
                                    <CountryImage country={player.country ?? undefined} />
                                    <Text variant="label-sm" numberOfLines={1} className="flex-1">
                                        {player.name}
                                    </Text>
                                    <Text variant="label-sm" className="tabular-nums">
                                        {player.score.toLocaleString()}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    ))}
                </View>
            )}
        </TeaserCard>
    );
};
