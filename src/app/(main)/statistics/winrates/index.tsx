import { MetaCivsResponse, useMeta } from '@app/api/meta';
import { Card } from '@app/components/card';
import { Icon } from '@app/components/icon';
import { PressableOpacity } from '@app/components/pressable-opacity';
import { StatsPage } from '@app/components/stats-overview/stats-page';
import { BalanceBar, CivIcon, EdgeText, MetaPlaceholder, pct, ShareBar } from '@app/components/stats-overview/stats-ui';
import { Text } from '@app/components/text';
import { useTranslation } from '@app/helper/translate';
import { useBreakpoints } from '@app/hooks/use-breakpoints';
import { faCaretDown, faCaretUp } from '@fortawesome/sharp-solid-svg-icons';
import { Link } from 'expo-router';
import { orderBy } from 'lodash';
import React, { useState } from 'react';
import { View } from 'react-native';

type CivStats = MetaCivsResponse['civs'][number];
type SortKey = 'winRate' | 'playRate';

const NAME_CLASS = 'w-24 md:w-40';
// Two bars plus their values do not fit side by side on a phone, so there the value sits above its bar.
const RATE_CLASS = 'flex-col-reverse gap-1 md:flex-row md:items-center md:gap-2';
// Extra space between the two rate columns, on top of the row's gap.
const PLAY_RATE_MARGIN = 12;
const VALUE_CLASS = 'items-end md:w-12';

const CivRow: React.FC<{ civ: CivStats; maxPlayRate: number; playRateWidth: number }> = ({ civ, maxPlayRate, playRateWidth }) => (
    <Link asChild href={`/statistics/winrates/${civ.civ}`}>
        <PressableOpacity className="flex-row items-center gap-3 md:gap-4 px-4 py-2 hover:bg-gray-50 hover:dark:bg-blue-800">
            <CivIcon civ={civ} size={24} />
            <Text variant="label-sm" className={NAME_CLASS} numberOfLines={1}>
                {civ.civName}
            </Text>
            <View className={`flex-1 ${RATE_CLASS}`}>
                <BalanceBar winRate={civ.winRate} className="md:flex-1" />
                <View className={VALUE_CLASS}>
                    <EdgeText winRate={civ.winRate} />
                </View>
            </View>
            <View className={RATE_CLASS} style={{ width: playRateWidth, marginLeft: PLAY_RATE_MARGIN }}>
                <ShareBar fraction={civ.playRate / maxPlayRate} className="md:flex-1" />
                <View className={VALUE_CLASS}>
                    <Text variant="label-sm" className="tabular-nums">
                        {pct(civ.playRate)}
                    </Text>
                </View>
            </View>
        </PressableOpacity>
    </Link>
);

export default function WinratesPage() {
    const getTranslation = useTranslation();
    const { isMedium } = useBreakpoints();
    const { data, error } = useMeta('civs');
    const [sort, setSort] = useState<{ key: SortKey; direction: 'asc' | 'desc' }>({ key: 'winRate', direction: 'desc' });

    const civs = orderBy(data?.civs ?? [], sort.key, sort.direction);
    // Play rate bars run to the most played civ, so they use the full width in both games.
    const maxPlayRate = Math.max(...civs.map((c) => c.playRate));

    // The win rate bar takes the space that is left; the play rate needs less precision.
    const playRateWidth = isMedium ? 192 : 52;

    const sortHeader = (key: SortKey, label: string) => (
        <PressableOpacity
            className={key === 'winRate' ? 'flex-1 flex-row items-center gap-1' : 'flex-row items-center gap-1'}
            // On a phone the label is wider than its column; aligned right, it runs into the free space on its left.
            style={key === 'playRate' && { width: playRateWidth, marginLeft: PLAY_RATE_MARGIN, justifyContent: isMedium ? 'flex-start' : 'flex-end' }}
            accessibilityRole="button"
            onPress={() => setSort({ key, direction: sort.key === key && sort.direction === 'desc' ? 'asc' : 'desc' })}
        >
            <Text variant="label-xs" color={sort.key === key ? 'default' : 'subtle'} className="uppercase shrink-0" numberOfLines={1}>
                {label}
            </Text>
            {sort.key === key && <Icon className="shrink-0" icon={sort.direction === 'desc' ? faCaretDown : faCaretUp} size={10} />}
        </PressableOpacity>
    );

    return (
        <StatsPage title={getTranslation('winrates.title')} matches={data?.matches}>
            <Card direction="vertical" className="gap-0! px-0! py-2!">
                {!data ? (
                    <MetaPlaceholder error={error} height={400} />
                ) : (
                    <>
                        <View className="flex-row items-center gap-3 md:gap-4 px-4 py-2">
                            <View style={{ width: 24 }} />
                            <View className={NAME_CLASS} />
                            {sortHeader('winRate', getTranslation('winrates.winrate'))}
                            {sortHeader('playRate', getTranslation('winrates.playrate'))}
                        </View>
                        {civs.map((civ) => (
                            <CivRow key={civ.civ} civ={civ} maxPlayRate={maxPlayRate} playRateWidth={playRateWidth} />
                        ))}
                    </>
                )}
            </Card>
        </StatsPage>
    );
}
