import { ScrollView } from '@app/components/scroll-view';
import { CrucibleTeaser } from '@app/components/crucible/crucible-teaser';
import { LeaderboardPreview } from '@app/components/stats-overview/leaderboard-preview';
import {
    CivWinratesTeaser,
    CountriesTeaser,
    MapCivTeaser,
    MatchupsTeaser,
    RatingGroupsTeaser,
    StatsTotals,
} from '@app/components/stats-overview/stats-overview-cards';
import { SectionTitle } from '@app/components/stats-overview/stats-ui';
import { Text } from '@app/components/text';
import { useTranslation } from '@app/helper/translate';
import { appConfig } from '@nex/dataset';
import { Stack } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

// The leaderboard preview reads the leaderboard API and the Crucible card /api/crucible; every other
// card reads /api/meta.
export default function StatisticsPage() {
    const getTranslation = useTranslation();

    // Cards are paired in rows of two on wide screens, each pair sized to hold about
    // the same amount of content so neither card in a row is left half empty.
    return (
        <ScrollView contentContainerClassName="py-4 gap-4 px-4">
            <Stack.Screen
                options={{
                    animation: 'none',
                    title: getTranslation('statistics.title'),
                }}
            />

            <StatsTotals />

            <View className="gap-4 md:flex-row">
                <LeaderboardPreview className="md:flex-[2]" />
                <CountriesTeaser className="md:flex-1" />
            </View>

            {appConfig.game === 'aoe4' && <CrucibleTeaser />}

            <SectionTitle
                title={getTranslation('statistics.meta.title')}
                right={
                    <Text variant="body-xs" color="subtle">
                        {getTranslation('statistics.scope.ranked1v1Last30')}
                    </Text>
                }
            />
            <View className="gap-4 md:flex-row">
                <CivWinratesTeaser />
                <MatchupsTeaser />
            </View>

            <View className="gap-4 md:flex-row">
                <MapCivTeaser />
                <RatingGroupsTeaser />
            </View>
        </ScrollView>
    );
}
