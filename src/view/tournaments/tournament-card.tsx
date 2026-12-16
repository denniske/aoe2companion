import { Card } from '@app/components/card';
import { Skeleton, SkeletonText } from '@app/components/skeleton';
import { Text } from '@app/components/text';
import { Image } from '@/src/components/uniwind/image';
import { Tournament } from '@app/api/liquipedia.types';
import { View } from 'react-native';

import { formatPrizePool, formatTier, tournamentStatus } from '../../helper/tournaments';
import { useTranslation } from '@app/helper/translate';
import { formatCustom } from '@nex/data';

const isCurrentYear = (date: Date | undefined) => date?.getFullYear() === new Date().getFullYear();

export const TournamentCard: React.FC<Tournament & { subtitle?: string; direction?: 'vertical' | 'horizontal' }> = ({
    direction = 'horizontal',
    ...tournament
}) => {
    const getTranslation = useTranslation();

    if (!tournament.path) {
        return <TournamentSkeletonCard subtitle={!!tournament.subtitle} direction={direction} />;
    }
    const status = tournamentStatus(tournament);
    const startDateFormat = isCurrentYear(tournament.start) ? 'LLL d' : 'LLL d (yyyy)';
    const start = tournament.start && formatCustom(tournament.start, startDateFormat);
    const endDate = tournament.end || tournament.start;
    const endDateFormat = isCurrentYear(endDate) ? 'LLL d' : 'LLL d (yyyy)';
    const end = endDate && formatCustom(endDate, endDateFormat);

    return (
        <Card
            href={`/competitive/tournaments/${encodeURIComponent(tournament.path)}`}
            direction={direction}
            className={direction === 'horizontal' ? '' : 'items-center w-36'}
        >
            <View className={`${direction === 'horizontal' ? 'w-12' : ''} items-center justify-center`}>
                <Image
                    source={{ uri: tournament.league?.image }}
                    className={`${direction === 'horizontal' ? 'w-12' : 'w-16'} aspect-square`}
                    contentFit="contain"
                />
            </View>
            {/* Vertical: stretch to the card's width, or on web the text sizes to its content and
                numberOfLines has no width to truncate against, so it spills into the next card. */}
            <View className={direction === 'horizontal' ? 'flex-1 gap-0.5' : 'items-center self-stretch'}>
                <Text variant={direction === 'horizontal' ? 'header-sm' : 'header-xs'} numberOfLines={1} align={direction === 'horizontal' ? undefined : 'center'}>
                    {tournament.name.replace(tournament.game, '').trim()}
                </Text>
                <Text variant={direction === 'horizontal' ? 'body-sm' : 'body-xs'} numberOfLines={direction === 'horizontal' ? 1 : 2} align={direction === 'horizontal' ? undefined : 'center'}>
                    {!!(tournament.tier) && formatTier(tournament.tier)} • {getTranslation(`tournaments.${status}date`, { start, end })} •{' '}
                    {!!(tournament.prizePool) && formatPrizePool(tournament.prizePool)}
                </Text>
                {!!(tournament.subtitle) && (
                    <Text variant={direction === 'horizontal' ? 'body-sm' : 'body-xs'} numberOfLines={1}>
                        {tournament.subtitle}
                    </Text>
                )}
            </View>
        </Card>
    );
};

export const TournamentSkeletonCard: React.FC<{ direction: 'horizontal' | 'vertical'; subtitle: boolean }> = ({ direction, subtitle }) => {
    return (
        <Card direction={direction} className={direction === 'horizontal' ? '' : 'items-center w-36'}>
            <View className={`${direction === 'horizontal' ? 'w-12' : ''} aspect-square items-center justify-center`}>
                <Skeleton className={`${direction === 'horizontal' ? 'w-12' : 'w-16'} aspect-square`} />
            </View>
            <View className={direction === 'horizontal' ? 'flex-1 gap-0.5' : 'items-center'}>
                <SkeletonText variant={direction === 'horizontal' ? 'header-sm' : 'header-xs'} />
                <SkeletonText variant={direction === 'horizontal' ? 'body-sm' : 'body-xs'} />
                {!!(subtitle) && <SkeletonText variant={direction === 'horizontal' ? 'body-sm' : 'body-xs'} />}
            </View>
        </Card>
    );
};
