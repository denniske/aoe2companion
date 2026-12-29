import { useCrucibleBoard, useCrucibleProfile, useCrucibleWeeklies } from '@app/api/crucible';
import { Button } from '@app/components/button';
import { Card } from '@app/components/card';
import { CrucibleBanner, crucibleEventLabel, CrucibleMutators, CrucibleRow } from '@app/components/crucible/crucible-ui';
import { Dropdown } from '@app/components/dropdown';
import { ScrollView } from '@app/components/scroll-view';
import { MetaPlaceholder } from '@app/components/stats-overview/stats-ui';
import { Text } from '@app/components/text';
import { useTranslation } from '@app/helper/translate';
import { useAuthProfileId } from '@app/queries/all';
import ButtonPicker from '@app/view/components/button-picker';
import NotFound from '@app/app/(main)/+not-found';
import { appConfig } from '@nex/dataset';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

export default function CruciblePage() {
    // The Crucible is an aoe4 game mode.
    return appConfig.game === 'aoe4' ? <CrucibleWeeklies /> : <NotFound />;
}

function CrucibleWeeklies() {
    const getTranslation = useTranslation();
    const { board: boardParam } = useLocalSearchParams<{ board?: string }>();
    const { data, error } = useCrucibleWeeklies();
    const weeklies = data?.weeklies ?? [];

    // The board lives in the url, so a link opens the same one. Without it, or for a board we do not
    // have, the running week is shown.
    const weekly =
        weeklies.find((w) => w.leaderboards.some((b) => String(b.leaderboardId) === boardParam)) ?? weeklies.find((w) => w.active) ?? weeklies[0];
    const board = weekly?.leaderboards.find((b) => String(b.leaderboardId) === boardParam) ?? weekly?.leaderboards[0];
    const selectBoard = (leaderboardId?: number) => router.setParams({ board: String(leaderboardId) });

    return (
        <ScrollView contentContainerClassName="py-4 gap-4 px-4">
            <Stack.Screen options={{ title: getTranslation('statistics.crucible.title') }} />

            <Text variant="body" color="subtle">
                {getTranslation('statistics.crucible.description')}
            </Text>

            {!data ? (
                <MetaPlaceholder error={error} height={400} />
            ) : !weekly || !board ? (
                <Text>{getTranslation('statistics.crucible.empty')}</Text>
            ) : (
                <>
                    {/* The week's menu opens over the rest of the page. */}
                    <View className="flex-row flex-wrap items-center gap-2 z-10">
                        <Dropdown
                            textVariant="label-sm"
                            value={String(weekly.eventId)}
                            options={weeklies.map((w) => ({ value: String(w.eventId), label: crucibleEventLabel(w, getTranslation) }))}
                            onChange={(eventId) => {
                                const next = weeklies.find((w) => String(w.eventId) === eventId);
                                // Stay on the same map where the other week has it.
                                selectBoard((next?.leaderboards.find((b) => b.name === board.name) ?? next?.leaderboards[0])?.leaderboardId);
                            }}
                        />
                        <ButtonPicker
                            wrap
                            className="shrink"
                            value={board.leaderboardId}
                            values={weekly.leaderboards.map((b) => b.leaderboardId)}
                            formatter={(id) => weekly.leaderboards.find((b) => b.leaderboardId === id)!.name}
                            onSelect={selectBoard}
                        />
                    </View>

                    <CrucibleBanner board={board} event={weekly} className="h-40 md:h-64" />
                    <CrucibleMutators mutators={board.mutators} />
                    {/* Keyed by board so opened rows do not carry over to the next one. */}
                    <CruciblePlayers key={board.leaderboardId} leaderboardId={board.leaderboardId} />
                </>
            )}
        </ScrollView>
    );
}

function CruciblePlayers({ leaderboardId }: { leaderboardId: number }) {
    const getTranslation = useTranslation();
    const authProfileId = useAuthProfileId();
    const { data, error, hasNextPage, isFetchingNextPage, fetchNextPage } = useCrucibleBoard(leaderboardId);
    const { data: own } = useCrucibleProfile(leaderboardId, authProfileId);

    if (!data) return <MetaPlaceholder error={error} height={400} />;

    const players = data.pages.flatMap((page) => page.players);
    const boons = Object.assign({}, ...data.pages.map((page) => page.boons));
    const me = own?.players[0];

    return (
        <>
            <Card direction="vertical" className="gap-0 px-0! py-0! overflow-hidden">
                {players.length === 0 && (
                    <Text color="subtle" className="p-4">
                        {getTranslation('statistics.crucible.empty')}
                    </Text>
                )}
                {!!me && <CrucibleRow player={me} boons={own.boons} highlight />}
                {/* The position is unique, a hidden profile has no id. */}
                {players.map((player) => (
                    <CrucibleRow
                        key={player.rank}
                        player={player}
                        boons={boons}
                        highlight={player.profileId != null && player.profileId === authProfileId}
                    />
                ))}
            </Card>
            {!!hasNextPage && (
                <View className="flex-row justify-center">
                    <Button disabled={isFetchingNextPage} onPress={() => fetchNextPage()}>
                        {getTranslation('footer.loadMore')}
                    </Button>
                </View>
            )}
            <Text variant="body-xs" color="subtle">
                {getTranslation('statistics.crucible.checkedNote')}
            </Text>
        </>
    );
}
