import {
    LADDER_TOURNAMENT_TRAILER_THUMBNAIL,
    LADDER_TOURNAMENT_TRAILER_URL,
    ladderTournamentEnabled,
    useLadderTournament,
} from '@app/api/ladder-tournament';
import { Card } from '@app/components/card';
import { Icon } from '@app/components/icon';
import { Text } from '@app/components/text';
import { Image } from '@app/components/uniwind/image';
import { useTranslation } from '@app/helper/translate';
import { openLink } from '@app/helper/url';
import {
    formatLadderRange,
    LadderPlayerLink,
    LadderStatusPill,
    LadderTournamentTitle,
    useLadderSeasonTitle,
} from '@app/view/ladder-tournament/ladder-components';
import { faPlayCircle } from '@fortawesome/sharp-solid-svg-icons';
import { Link as ExpoLink } from 'expo-router';
import { Platform, Pressable, View, ViewStyle } from 'react-native';

const LADDER_HREF = '/competitive/ladder-tournament';
const isWeb = Platform.OS === 'web';

// Web only. The card holds links of its own (the trailer, the leaders), and a link inside a link is invalid HTML
// that React warns about. So on web the card is not a link: an empty one is stretched over it, and the content
// sits on top with clicks passing through to it, except on the elements marked `clickable`. On native nesting
// is fine and the card stays a plain link, with inner Pressables claiming their own touches.
const passThrough: ViewStyle | undefined = isWeb ? { pointerEvents: 'none' } : undefined;
const clickable: ViewStyle | undefined = isWeb ? { pointerEvents: 'auto' } : undefined;

/** The season trailer. A real link on web, so it can be middle-clicked and shows its URL on hover. */
const LadderTrailer: React.FC = () => {
    const getTranslation = useTranslation();
    // react-native-web renders a Pressable with `href` as an <a>; the prop is not in React Native's types.
    const linkProps: object = isWeb
        ? { href: LADDER_TOURNAMENT_TRAILER_URL, hrefAttrs: { target: '_blank', rel: 'noopener noreferrer' } }
        : { onPress: () => openLink(LADDER_TOURNAMENT_TRAILER_URL) };
    return (
        <Pressable
            {...linkProps}
            role="link"
            aria-label={getTranslation('ladderTournament.watchTrailer')}
            style={clickable}
            className="w-full md:w-64 aspect-video rounded overflow-hidden bg-black hover:opacity-90 transition-opacity"
        >
            <Image source={{ uri: LADDER_TOURNAMENT_TRAILER_THUMBNAIL }} className="w-full h-full" contentFit="cover" />
            <View className="absolute inset-0 items-center justify-center bg-black/20">
                <Icon icon={faPlayCircle} size={36} color="white" />
            </View>
        </Pressable>
    );
};

/** The Ladder Tournament's current season, linking to its page. Renders nothing while there is no data. */
export const LadderFeaturedCard: React.FC = () => {
    const getTranslation = useTranslation();
    const seasonTitle = useLadderSeasonTitle();
    const { data } = useLadderTournament();
    const featured = data?.seasons.find((season) => season.id === data.featuredSeasonId);

    if (!ladderTournamentEnabled || !featured) return null;

    const leaders = featured.standings.slice(0, 3);

    return (
        <Card href={isWeb ? undefined : LADDER_HREF} direction="vertical">
            {isWeb && (
                <ExpoLink href={LADDER_HREF} asChild>
                    <Pressable
                        aria-label={getTranslation('ladderTournament.title')}
                        className="absolute inset-0 rounded-lg hover:bg-gray-50 dark:hover:bg-blue-800 transition-colors"
                    />
                </ExpoLink>
            )}
            <View style={passThrough} className="flex-col md:flex-row md:items-center gap-4">
                <View className="gap-2 md:flex-1">
                    <LadderTournamentTitle subtitle={seasonTitle(featured)} />
                    <View className="flex-row flex-wrap items-center gap-2">
                        <LadderStatusPill season={featured} />
                        <Text variant="body-sm" color="subtle">
                            {formatLadderRange(featured.ladderStart, featured.ladderEnd)}
                        </Text>
                    </View>
                    {leaders.length > 0 && (
                        <View className="flex-row flex-wrap gap-x-4 gap-y-1">
                            {leaders.map((row) => (
                                <View key={row.profileId} className="flex-row items-center gap-1">
                                    <Text variant="label-sm">{row.position}.</Text>
                                    <View style={clickable} className="shrink min-w-0">
                                        <LadderPlayerLink player={row} />
                                    </View>
                                    <Text variant="body-sm" color="subtle">
                                        {getTranslation('ladderTournament.points', { score: row.score })}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    )}
                </View>
                <LadderTrailer />
            </View>
        </Card>
    );
};
