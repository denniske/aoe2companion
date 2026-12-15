import { Card } from '@app/components/card';
import { Text } from '@app/components/text';
import { getCountryName } from '@app/helper/flags';
import { CountryImage } from '@app/view/components/country-image';
import { Country } from '@nex/data';
import { Href } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { MetaCiv, MIN_CELL_GAMES, useMeta } from '@app/api/meta';
import { format } from 'date-fns';
import { zhCN, zhTW } from 'date-fns/locale';
import { getLanguage } from '@nex/data';
import { useTranslation } from '@app/helper/translate';
import { cellLookup, indexBy, MIN_RANKED_GAMES, ratingGroupLabel } from './meta-helpers';
import { BalanceBar, CivIcon, EdgeText, goldAlpha, MapThumb, MetaPlaceholder, ShareBar, WinRateHeatmap } from './stats-ui';

/**
 * One overview card: a heading, the preview, and a link
 * along the bottom edge into the page it summarises.
 */
export const TeaserCard: React.FC<{ title: string; href?: Href; linkLabel?: string; className?: string; children: React.ReactNode }> = ({
    title,
    href,
    linkLabel,
    className,
    children,
}) => {
    const getTranslation = useTranslation();
    return (
    // md:flex-1 only: on mobile the cards stack in a column, where flex-1's zero basis
    // shrinks the card below its content and the link spills out under the border.
    // The whole card is the link, so the label below is plain text: anchors can't nest.
    <Card direction="vertical" href={href} className={`group md:flex-1 gap-3 ${className ?? ''}`}>
        <Text variant="label-lg">{title}</Text>
        {/* grow, not flex-1: flex-1 is a zero basis on web, which collapses the body under its content. */}
        <View className="grow">{children}</View>
        {href && (
            <Text variant="label-sm" className="self-start text-gold-700! dark:text-gold-400! group-hover:underline">
                {linkLabel ?? getTranslation('statistics.showMore')} →
            </Text>
        )}
    </Card>
    );
};

// By default bars are scaled from 80% of the series minimum, not zero: hourly activity
// never drops near zero, so a zero baseline flattens the daily curve into a solid block.
// `fromZero` is for totals, where bar height has to be proportional to the count: the
// daily series ends in today's partial count, which as the minimum would otherwise set
// the baseline and shrink its own bar to almost nothing.
const ActivityBars: React.FC<{ values: number[]; labels: string[]; fromZero?: boolean }> = ({ values, labels, fromZero }) => {
    const max = Math.max(...values);
    const min = fromZero ? 0 : Math.min(...values) * 0.8;
    return (
        <View className="gap-1">
            <View className="flex-row items-end gap-0.5 h-14">
                {values.map((value, i) => (
                    <View
                        key={i}
                        className="flex-1 rounded-t-sm"
                        style={{ height: `${((value - min) / (max - min || 1)) * 100}%`, backgroundColor: goldAlpha(i === values.length - 1 ? 1 : 0.4) }}
                    />
                ))}
            </View>
            {/* One label per bar: center each under its bar, in a cell matching the bar row's
                flex-1 + gap-0.5. Otherwise the labels mark the start, middle and end of the range. */}
            {labels.length === values.length ? (
                <View className="flex-row gap-0.5">
                    {labels.map((label, i) => (
                        <Text key={i} variant="body-tn" color="subtle" className="flex-1 text-center">
                            {label}
                        </Text>
                    ))}
                </View>
            ) : (
                <View className="flex-row justify-between">
                    {labels.map((label, i) => (
                        <Text key={i} variant="body-tn" color="subtle">
                            {label}
                        </Text>
                    ))}
                </View>
            )}
        </View>
    );
};

export const StatsTotals: React.FC = () => {
    const getTranslation = useTranslation();
    const language = getLanguage();
    const weekdayLocale = language === 'zh-hans' ? zhCN : language === 'zh-hant' ? zhTW : undefined;
    const { data, error } = useMeta('activity');
    if (!data) {
        return (
            <Card>
                <MetaPlaceholder error={error} height={120} />
            </Card>
        );
    }
    const hourly = data.hourly.map((h) => h.players);
    const today = data.daily[data.daily.length - 1];
    return (
        <Card direction="vertical" className="md:flex-row gap-6">
            <View className="flex-1 gap-2">
                <View className="flex-row items-center gap-2">
                    <View className="w-2 h-2 rounded-full bg-gold-500" />
                    <Text variant="label-sm" color="subtle" className="uppercase">
                        {getTranslation('statistics.overview.lastHour')}
                    </Text>
                </View>
                <Text variant="header-lg" className="tabular-nums">
                    {(hourly[hourly.length - 1] ?? 0).toLocaleString()}
                </Text>
                <ActivityBars
                    values={hourly}
                    labels={[getTranslation('statistics.overview.ago48'), getTranslation('statistics.overview.ago24'), getTranslation('statistics.overview.ago1')]}
                />
            </View>
            <View className="hidden md:flex w-px bg-border" />
            <View className="flex-1 gap-2">
                <Text variant="label-sm" color="subtle" className="uppercase">
                    {getTranslation('statistics.overview.matchesToday')}
                </Text>
                <Text variant="header-lg" className="tabular-nums">
                    {(today?.matches ?? 0).toLocaleString()}
                </Text>
                <ActivityBars
                    fromZero
                    values={data.daily.map((d) => d.matches)}
                    labels={data.daily.map((d) => format(new Date(`${d.day}T12:00:00Z`), 'EEE', { locale: weekdayLocale }) as string)}
                />
            </View>
        </Card>
    );
};

// Fixed name column, bar filling the rest: a flex-1 name left a wide gap before a short bar.
const CivEdgeRow: React.FC<{ civ: MetaCiv; winRate: number }> = ({ civ, winRate }) => (
    <View className="flex-row items-center gap-2 py-1">
        <CivIcon civ={civ} />
        <Text variant="label-sm" className="w-28" numberOfLines={1}>
            {civ.civName}
        </Text>
        <BalanceBar winRate={winRate} className="flex-1" />
        <View className="w-12 items-end">
            <EdgeText winRate={winRate} />
        </View>
    </View>
);

export const CivWinratesTeaser: React.FC = () => {
    const getTranslation = useTranslation();
    const { data, error } = useMeta('civs');
    const byWinRate = [...(data?.civs ?? [])].filter((c) => c.games >= MIN_RANKED_GAMES).sort((a, b) => b.winRate - a.winRate);
    return (
        <TeaserCard
            title={getTranslation('winrates.title')}
            href="/statistics/winrates"
            linkLabel={getTranslation('statistics.overview.allWinrates')}
        >
            {!data ? (
                <MetaPlaceholder error={error} />
            ) : (
                <>
                    <Text variant="label-xs" color="subtle" className="uppercase mb-1">
                        {getTranslation('statistics.overview.strongest')}
                    </Text>
                    {byWinRate.slice(0, 4).map((c) => (
                        <CivEdgeRow key={c.civ} civ={c} winRate={c.winRate} />
                    ))}
                    <Text variant="label-xs" color="subtle" className="uppercase mt-3 mb-1">
                        {getTranslation('statistics.overview.weakest')}
                    </Text>
                    {byWinRate
                        .slice(-3)
                        .reverse()
                        .map((c) => (
                            <CivEdgeRow key={c.civ} civ={c} winRate={c.winRate} />
                        ))}
                </>
            )}
        </TeaserCard>
    );
};

export const MatchupsTeaser: React.FC = () => {
    const getTranslation = useTranslation();
    const { data, error } = useMeta('matchups');
    const civById = indexBy(data?.civs ?? [], (c) => c.civ);
    const value = cellLookup(data?.matchups ?? [], (m) => m.civ, (m) => m.opponent);
    const civs = (data?.civs ?? []).slice(0, 6).map((c) => c.civ);
    return (
        <TeaserCard
            title={getTranslation('statistics.matchups.title')}
            href="/statistics/matchups"
            linkLabel={getTranslation('statistics.matchups.fullTable')}
        >
            {!data ? (
                <MetaPlaceholder error={error} />
            ) : (
                <View className="items-start">
                    <WinRateHeatmap<string, string>
                        rows={civs}
                        columns={civs}
                        value={value}
                        rowHeader={(civ) => <CivIcon civ={civById.get(civ)} />}
                        columnHeader={(civ) => <CivIcon civ={civById.get(civ)} />}
                    />
                </View>
            )}
        </TeaserCard>
    );
};

export const MapCivTeaser: React.FC = () => {
    const getTranslation = useTranslation();
    const { data, error } = useMeta('maps');
    const civById = indexBy(data?.civs ?? [], (c) => c.civ);
    const maxGames = data?.maps[0]?.games ?? 1;
    return (
        <TeaserCard
            title={getTranslation('maps.title')}
            href="/statistics/maps"
            linkLabel={getTranslation('statistics.maps.allMaps')}
        >
            {!data ? (
                <MetaPlaceholder error={error} />
            ) : (
                data.maps.slice(0, 5).map((map) => {
                    const best = data.mapCivs.filter((c) => c.map === map.map && c.games >= MIN_RANKED_GAMES).sort((a, b) => b.winRate - a.winRate)[0];
                    return (
                        <View key={map.map} className="flex-row items-center gap-3 py-1">
                            <MapThumb map={map} size={34} />
                            <View className="flex-1 gap-1">
                                <View className="flex-row items-baseline justify-between">
                                    <Text variant="label-sm" numberOfLines={1} className="flex-1">
                                        {map.mapName}
                                    </Text>
                                    <Text variant="body-xs" color="subtle" className="tabular-nums">
                                        {getTranslation('statistics.maps.playRatePercent', { percent: (map.playRate * 100).toFixed(0) })}
                                    </Text>
                                </View>
                                <ShareBar fraction={map.games / maxGames} />
                            </View>
                            <View className="items-center w-12">
                                {best && (
                                    <>
                                        <CivIcon civ={civById.get(best.civ)} size={18} />
                                        <EdgeText winRate={best.winRate} mode="edge" variant="label-xs" />
                                    </>
                                )}
                            </View>
                        </View>
                    );
                })
            )}
        </TeaserCard>
    );
};

export const RatingGroupsTeaser: React.FC = () => {
    const getTranslation = useTranslation();
    const { data, error } = useMeta('rating-groups');
    return (
        <TeaserCard title={getTranslation('statistics.rating.title')} href="/statistics/rating" linkLabel={getTranslation('statistics.rating.civsByRating')}>
            {!data ? (
                <MetaPlaceholder error={error} />
            ) : (
                data.groups.map((group) => {
                    // The API sorts each group's civs by win rate; skip the ones with too few games to mean anything.
                    const best = group.civs.find((c) => c.games >= MIN_CELL_GAMES * 3);
                    const label = ratingGroupLabel(group);
                    return (
                        <View key={group.key} className="flex-row items-center gap-2 py-1.5">
                            <View className="w-24">
                                <Text variant="label-sm">{label.name}</Text>
                                <Text variant="body-tn" color="subtle">
                                    {label.range}
                                </Text>
                            </View>
                            {best ? (
                                <>
                                    <CivIcon civ={best} size={22} />
                                    <Text variant="label-sm" className="flex-1 md:flex-none md:w-28" numberOfLines={1}>
                                        {best.civName}
                                    </Text>
                                    {/* Same bar as the Civilizations card, filling what was empty space. Below md
                                        the level column leaves it no room, so the name takes the row instead. */}
                                    <BalanceBar winRate={best.winRate} className="hidden md:flex flex-1" />
                                    <View className="w-12 items-end">
                                        <EdgeText winRate={best.winRate} />
                                    </View>
                                </>
                            ) : (
                                <Text variant="body-xs" color="subtle" className="flex-1">
                                    {getTranslation('statistics.rating.notEnoughGames')}
                                </Text>
                            )}
                        </View>
                    );
                })
            )}
        </TeaserCard>
    );
};

export const CountriesTeaser: React.FC<{ className?: string }> = ({ className }) => {
    const getTranslation = useTranslation();
    const { data, error } = useMeta('countries');
    const top = (data?.countries ?? []).slice(0, 7);
    const max = top[0]?.players ?? 1;
    return (
        <TeaserCard
            title={getTranslation('statistics.countries.title')}
            href="/statistics/countries"
            linkLabel={getTranslation('statistics.countries.allCountries')}
            className={className}
        >
            {!data ? (
                <MetaPlaceholder error={error} />
            ) : (
                // flex-1 + justify-between: beside the taller leaderboard on md+ the card is
                // stretched, and this spreads the leftover height between the rows instead
                // of leaving it empty at the bottom. Unstretched (mobile) it changes nothing.
                <View className="flex-1 justify-between">
                    {top.map((country) => (
                        <View key={country.country} className="flex-row items-center gap-2 py-1">
                            <CountryImage country={country.country} />
                            <View className="flex-1 gap-1">
                                <View className="flex-row justify-between">
                                    <Text variant="label-sm" numberOfLines={1} className="flex-1">
                                        {getCountryName(country.country as Country)}
                                    </Text>
                                    <Text variant="body-xs" color="subtle" className="tabular-nums">
                                        {country.players.toLocaleString()}
                                    </Text>
                                </View>
                                <ShareBar fraction={country.players / max} />
                            </View>
                        </View>
                    ))}
                </View>
            )}
        </TeaserCard>
    );
};
