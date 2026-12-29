import { CrucibleBoard, CrucibleBoon, CrucibleEvent, CrucibleMutator, CruciblePlayer } from '@app/api/crucible';
import { CivIcon, goldAlpha } from '@app/components/stats-overview/stats-ui';
import { Text } from '@app/components/text';
import { Image } from '@app/components/uniwind/image';
import { useTranslation } from '@app/helper/translate';
import { CountryImage } from '@app/view/components/country-image';
import { formatAgo, formatDateShort } from '@nex/data';
import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

type GetTranslation = ReturnType<typeof useTranslation>;

export function crucibleEventLabel(event: CrucibleEvent, getTranslation: GetTranslation) {
    return event.week != null ? getTranslation('statistics.crucible.week', { week: event.week }) : event.name;
}

function crucibleEventDate(event: CrucibleEvent, getTranslation: GetTranslation) {
    const date = formatDateShort(new Date(event.endedAt));
    return event.active ? getTranslation('statistics.crucible.endsOn', { date }) : getTranslation('statistics.crucible.endedOn', { date });
}

const difficultyLabel = (difficulty: number | null, getTranslation: GetTranslation) =>
    difficulty == null ? null : getTranslation(`statistics.crucible.difficulty.${difficulty}` as any);

const BANNER_POSITION = { right: 0, top: '30%' } as const;

/**
 * A map's painting with the board's name on it. The left side of every one of them is dark in the
 * game's art, so the text is white in both themes; without a picture the same colour stays behind it.
 */
export const CrucibleBanner: React.FC<{ board: CrucibleBoard; event: CrucibleEvent; className?: string }> = ({ board, event, className }) => {
    const getTranslation = useTranslation();
    return (
        <View className={`rounded-lg overflow-hidden justify-end p-4 ${className ?? ''}`} style={styles.banner}>
            {!!board.imageUrl && (
                // A wide banner shows a strip of the picture. The figures' heads are in its upper third.
                <Image
                    source={{ uri: board.imageUrl }}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                    contentPosition={BANNER_POSITION}
                    transition={150}
                />
            )}
            <Text variant="header-lg" color="text-white" style={styles.bannerText}>
                {board.name}
            </Text>
            <Text variant="body-sm" color="text-white" style={styles.bannerText}>
                {crucibleEventLabel(event, getTranslation)} · {crucibleEventDate(event, getTranslation)}
            </Text>
            <Text variant="body-sm" color="text-white" style={styles.bannerText}>
                {getTranslation('statistics.crucible.players', { players: board.total.toLocaleString() })}
            </Text>
        </View>
    );
};

/** The week's rules. Below md the descriptions would push the board off the screen, so they open on tap. */
export const CrucibleMutators: React.FC<{ mutators: CrucibleMutator[] }> = ({ mutators }) => {
    const [open, setOpen] = useState<string | null>(null);
    return (
        <View className="flex-row flex-wrap gap-2">
            {mutators.map((mutator) => (
                <Pressable
                    key={mutator.key}
                    onPress={() => setOpen(open === mutator.key ? null : mutator.key)}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: open === mutator.key }}
                    // Two per row on a phone, all four on a wide screen.
                    className="flex-row gap-2 p-2 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-blue-900 grow basis-[45%] md:basis-0"
                >
                    <Image source={{ uri: mutator.icon }} style={styles.icon} contentFit="contain" />
                    <View className="flex-1 justify-center">
                        <Text variant="label-sm">{mutator.name}</Text>
                        <Text variant="body-xs" color="subtle" className={open === mutator.key ? '' : 'hidden md:flex'}>
                            {mutator.description}
                        </Text>
                    </View>
                </Pressable>
            ))}
        </View>
    );
};

const TIERS = ['', 'I', 'II', 'III', 'IV', 'V'];
const boonTier = (boon: CrucibleBoon) => `${TIERS[boon.tier] ?? boon.tier}${boon.ascended ? '★' : ''}`;

/** One player. Tapping opens the latest run: its difficulty, civ and every boon with its text. */
export const CrucibleRow: React.FC<{ player: CruciblePlayer; boons: Record<string, CrucibleBoon>; highlight?: boolean }> = ({
    player,
    boons,
    highlight,
}) => {
    const getTranslation = useTranslation();
    const [open, setOpen] = useState(false);
    // Boons newer than the backend's list have an id but no entry.
    const known = player.boons.map((id) => boons[id]).filter((boon) => !!boon);
    const difficulty = difficultyLabel(player.difficulty, getTranslation);
    const run = [player.civName, difficulty].filter(Boolean).join(' · ');

    return (
        <View className="border-b border-border" style={highlight ? styles.highlight : undefined}>
            <Pressable
                onPress={() => setOpen(!open)}
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                className="flex-row items-center gap-3 py-2 px-4 hover:bg-gray-50 dark:hover:bg-blue-800"
            >
                <Text variant="label-sm" color="subtle" className="w-10">
                    #{player.rank}
                </Text>
                <CivIcon civ={player.civImageUrl ? { civImageUrl: player.civImageUrl } : undefined} size={28} />
                <View className="flex-1">
                    <View className="flex-row items-center">
                        <CountryImage country={player.country ?? undefined} />
                        <Text variant={highlight ? 'header-xs' : 'label'} numberOfLines={1} className="flex-1">
                            {player.name}
                        </Text>
                    </View>
                    <Text variant="body-xs" color="subtle" numberOfLines={1}>
                        {run}
                    </Text>
                </View>
                <View className="hidden md:flex flex-row gap-1">
                    {known.map((boon, i) => (
                        <Image key={i} source={{ uri: boon.icon }} style={styles.smallIcon} contentFit="contain" accessibilityLabel={boon.name} />
                    ))}
                </View>
                <Text variant="label" className="w-16 tabular-nums" align="right">
                    {player.score.toLocaleString()}
                </Text>
            </Pressable>

            {!!open && (
                <View className="px-4 pb-3 gap-3 md:pl-[68px]">
                    <Text variant="body-xs" color="subtle">
                        {getTranslation('statistics.crucible.latestRun')}
                        {run ? ` · ${run}` : ''}
                        {player.lastMatchTime ? ` · ${formatAgo(new Date(player.lastMatchTime))}` : ''}
                    </Text>
                    <View className="flex-row flex-wrap gap-x-4 gap-y-2">
                        {known.map((boon, i) => (
                            <View key={i} className="flex-row gap-2 w-full md:w-[47%]">
                                <Image source={{ uri: boon.icon }} style={styles.icon} contentFit="contain" />
                                <View className="flex-1">
                                    <Text variant="label-sm">
                                        {boon.name} {boonTier(boon)}
                                    </Text>
                                    <Text variant="body-xs" color="subtle">
                                        {boon.description}
                                    </Text>
                                </View>
                            </View>
                        ))}
                    </View>
                    {player.profileId != null && (
                        <Link href={`/players/${player.profileId}`} className="self-start">
                            <Text variant="label-sm" className="text-gold-700! dark:text-gold-400!">
                                {getTranslation('statistics.crucible.showProfile')} →
                            </Text>
                        </Link>
                    )}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    // The dark tone the paintings fade into.
    banner: { backgroundColor: '#23282f' },
    bannerText: { textShadowColor: 'rgba(0, 0, 0, 0.8)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
    icon: { width: 32, height: 32 },
    smallIcon: { width: 24, height: 24 },
    highlight: { backgroundColor: goldAlpha(0.15) },
});
