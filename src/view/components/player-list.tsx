import { PressableOpacity } from '@app/components/pressable-opacity';
import { AvatarBadge } from '@app/components/avatar-badge';
import { Button } from '@app/components/button';
import { Card } from '@app/components/card';
import { FlatList, FlatListProps, FlatListRef } from '@app/components/flat-list';
import { Icon } from '@app/components/icon';
import { faAngleRight, faCircleCheck, faPlus, faUser } from '@fortawesome/sharp-solid-svg-icons';
import { Skeleton, SkeletonText } from '@app/components/skeleton';
import { Text } from '@app/components/text';
import { Href, Link } from 'expo-router';
import React from 'react';
import { Platform, View, ViewStyle } from 'react-native';
import { Image } from '@/src/components/uniwind/image';
import { useAuthProfileId } from '@app/queries/all';
import { useBreakpoints } from '@app/hooks/use-breakpoints';
import { UserLoginWrapper } from '@app/components/user-login-wrapper';
import { CustomFragment } from '@app/components/custom-fragment';
import { useTranslation } from '@app/helper/translate';
import cn from 'classnames';

export interface IPlayerListPlayer {
    country?: string;
    games?: number;
    name?: string;
    profileId: number;
    steamId?: string;
    verified?: boolean;
    avatarMediumUrl?: string;
}

/** 999 -> "999", 1620 -> "1.6k", 12019 -> "12k": the player boxes are too narrow for more. */
function formatGames(games?: number) {
    if (!games) return '<10';
    if (games < 1000) return games.toString();
    const thousands = games / 1000;
    return `${thousands < 10 ? Math.round(thousands * 10) / 10 : Math.round(thousands)}k`;
}

interface IPlayerProps<PlayerType extends IPlayerListPlayer> {
    player: PlayerType | 'select' | 'follow' | 'loading';
    selectedUser?: (user: any) => void;
    actionText?: string;
    action?: (player: PlayerType) => React.ReactNode;
    footer?: (player?: PlayerType) => React.ReactNode;
    image?: (player?: PlayerType) => React.ReactNode;
    variant?: 'vertical' | 'horizontal';
    wrap?: boolean;
    hideIcons?: boolean;
    playerStyle?: ViewStyle;
    shouldLink: boolean;
}

function Player<PlayerType extends IPlayerListPlayer>({
    player,
    selectedUser,
    actionText,
    action,
    variant,
    wrap,
    footer,
    image,
    hideIcons,
    playerStyle,
    shouldLink,
}: IPlayerProps<PlayerType>) {
    const getTranslation = useTranslation();
    const { isMedium } = useBreakpoints();
    const authProfileId = useAuthProfileId();

    // When wrapping, cards get a fixed width so the rows line up as a grid instead of a ragged flow.
    const cardWidthClassName = wrap ? 'w-20 md:w-32' : undefined;

    const FullSkeleton = (
        <>
            <View className="w-7 h-7 md:w-12 md:h-12 items-center justify-center">
                <Skeleton className="w-6 h-6 md:w-10 md:h-10" />
            </View>
            <SkeletonText variant={isMedium ? 'label' : 'body-sm'} />
            {footer ? footer() : <SkeletonText variant={isMedium ? 'body-sm' : 'body-xs'} />}
        </>
    );

    if (player === 'loading') {
        return (
            <Card direction="vertical" className="items-center justify-center gap-1! py-2 px-1.5! w-20 md:w-32 md:py-4" style={playerStyle}>
                {FullSkeleton}
            </Card>
        );
    }

    if (player === 'select') {
        return (
            <UserLoginWrapper
                Component={Card}
                direction="vertical"
                className="items-center justify-center gap-1! py-2 px-1.5! w-20 md:w-32 md:py-4 relative"
                href="/players/select"
                style={playerStyle}
            >
                <View className="opacity-0 gap-1">{FullSkeleton}</View>

                <View className="absolute inset-0 items-center justify-center gap-2">
                    <Icon icon={faUser} color="brand" size={isMedium ? 48 : 28} />
                    <Text numberOfLines={1} variant={isMedium ? 'label' : 'body-sm'} allowFontScaling={false}>
                        {getTranslation('playerlist.findme')}
                    </Text>
                </View>
            </UserLoginWrapper>
        );
    }

    if (player === 'follow') {
        return (
            <UserLoginWrapper
                Component={Card}
                direction="vertical"
                className="items-center justify-center gap-1! py-2 px-1.5! w-20 md:w-32 md:py-4 relative"
                href="/players/follow"
                style={playerStyle}
            >
                <View className="opacity-0 gap-1">{FullSkeleton}</View>

                <View className="absolute inset-0 items-center justify-center gap-2">
                    <Icon icon={faPlus} color="brand" size={isMedium ? 48 : 28} />
                    <Text numberOfLines={1} variant={isMedium ? 'label' : 'body-sm'} allowFontScaling={false}>
                        {getTranslation('playerlist.addplayer')}
                    </Text>
                </View>
            </UserLoginWrapper>
        );
    }

    const isMe = player.profileId === authProfileId;
    let href: Href | undefined;

    if (shouldLink) {
        if ('href' in player) {
            href = player.href as Href;
        } else if (player.profileId) {
            href = `/players/${player.profileId}`;
        }
    }

    if (variant === 'horizontal') {
        return (
            <Card
                direction="vertical"
                className={cn('items-center justify-center gap-1! py-2 px-1.5! md:py-4', cardWidthClassName ?? 'md:min-w-32')}
                style={playerStyle}
                onPress={selectedUser ? () => selectedUser?.(player) : undefined}
                href={href}
            >
                {image ? (
                    image(player)
                ) : (
                    <View className="mb-1">
                        <Image source={{ uri: player.avatarMediumUrl }} className="w-7 h-7 md:w-12 md:h-12 rounded-full" />
                        {!hideIcons && <AvatarBadge isMe={isMe} verified={!!player.profileId && player.verified} size={isMedium ? 14 : 11} surface="card" />}
                    </View>
                )}
                {!!player.name && (
                    <Text numberOfLines={1} className="max-w-full" variant={isMedium ? 'label' : 'body-sm'} allowFontScaling={false}>
                        {player.name}
                    </Text>
                )}

                {footer ? (
                    footer(player)
                ) : (
                    <Text color="subtle" variant={isMedium ? 'body-sm' : 'body-xs'} numberOfLines={1} allowFontScaling={false}>
                        {getTranslation('profilecard.matches', { games: formatGames(player.games), count: player.games || undefined })}
                    </Text>
                )}
            </Card>
        );
    }

    const Wrapper = href ? Link : CustomFragment;

    return (
        <Wrapper href={href!} asChild>
            <PressableOpacity
                className="flex-row items-center w-full gap-2"
                onPress={selectedUser ? () => selectedUser?.(player) : undefined}
                style={playerStyle}
            >
                {image ? image(player) : <Image source={{ uri: player.avatarMediumUrl }} className="w-7 h-7 rounded-full" />}
                <View>
                    <View className="flex-row gap-1 items-center">
                        <Text numberOfLines={1} variant="label">
                            {player.name}
                        </Text>
                        {isMe && !hideIcons && <Icon className="shrink-0" color="brand" icon={faUser} size={12} />}
                        {!isMe && !hideIcons && player.profileId && player.verified && <Icon className="shrink-0" color="brand" icon={faCircleCheck} size={12} />}
                    </View>
                    {footer ? (
                        footer(player)
                    ) : (
                        <Text variant="body-sm" color="subtle">
                            {getTranslation('profilecard.matches', { games: formatGames(player.games), count: player.games || undefined })}
                        </Text>
                    )}
                </View>
                <View className="flex-1 flex-row justify-end gap-2">
                    {!!(action) && action(player)}
                    {!!(actionText && selectedUser) && (
                        <Button size="small" onPress={() => selectedUser?.(player)} href={href}>
                            {actionText}
                        </Button>
                    )}
                </View>
                <Icon icon={faAngleRight} color="brand" size={20} />
            </PressableOpacity>
        </Wrapper>
    );
}

interface ISearchProps<PlayerType extends IPlayerListPlayer>
    extends Omit<FlatListProps<PlayerType | 'select' | 'follow' | 'loading'>, 'data' | 'renderItem'> {
    list?: (PlayerType | 'select' | 'follow' | 'loading')[];
    selectedUser?: (user: any) => void;
    actionText?: string;
    action?: (player: PlayerType) => React.ReactNode;
    footer?: (player?: PlayerType) => React.ReactNode;
    image?: (player?: PlayerType) => React.ReactNode;
    variant?: 'vertical' | 'horizontal';
    /** On web, lay horizontal cards out as a wrapping grid instead of a horizontally scrolling row. */
    wrap?: boolean;
    /** In wrap mode, only render this many cards until the user presses "show more". */
    collapseAfter?: number;
    flatListRef?: FlatListRef<PlayerType | 'select' | 'follow' | 'loading'>;
    hideIcons?: boolean;
    shouldLink?: boolean;
    playerStyle?: ViewStyle;
}

export default function PlayerList<PlayerType extends IPlayerListPlayer>({
    list = [],
    selectedUser,
    actionText,
    action,
    variant = 'vertical',
    wrap,
    collapseAfter,
    flatListRef,
    footer,
    image,
    hideIcons,
    playerStyle,
    shouldLink = true,
    ...props
}: ISearchProps<PlayerType>) {
    const getTranslation = useTranslation();
    const { isMedium } = useBreakpoints();
    const [expanded, setExpanded] = React.useState(false);

    const renderPlayer = (item: PlayerType | 'select' | 'follow' | 'loading') => (
        <Player
            player={item}
            selectedUser={selectedUser}
            actionText={actionText}
            action={action}
            footer={footer}
            image={image}
            variant={variant}
            wrap={wrap}
            hideIcons={hideIcons}
            playerStyle={playerStyle}
            shouldLink={shouldLink}
        />
    );

    // Only wrap on wider web viewports: on a phone browser the cards are narrow enough that wrapping
    // would turn a short row into many rows, so keep the horizontal scroller there.
    if (wrap && variant === 'horizontal' && Platform.OS === 'web' && isMedium) {
        const hiddenCount = collapseAfter && !expanded ? Math.max(list.length - collapseAfter, 0) : 0;
        const visible = hiddenCount > 0 ? list.slice(0, collapseAfter) : list;

        return (
            <View className="px-4 gap-2 items-start">
                <View className="flex-row flex-wrap gap-2">
                    {visible.map((item, index) => (
                        <React.Fragment key={index}>{renderPlayer(item)}</React.Fragment>
                    ))}
                </View>
                {hiddenCount > 0 && (
                    <Button size="small" onPress={() => setExpanded(true)}>
                        {getTranslation('main.stats.showmore')}
                    </Button>
                )}
            </View>
        );
    }

    return (
        <FlatList
            initialNumToRender={variant === 'horizontal' ? 5 : undefined}
            ref={flatListRef}
            data={list}
            horizontal={variant === 'horizontal'}
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="always"
            ItemSeparatorComponent={() =>
                variant === 'vertical' ? <View className="h-px bg-gray-200 dark:bg-gray-800 w-full my-2.5" /> : <View className="w-2" />
            }
            contentContainerClassName="px-4"
            renderItem={({ item }) => renderPlayer(item)}
            keyExtractor={(_item, index) => index.toString()}
            className={variant === 'horizontal' ? 'flex-none' : ''}
            {...props}
        />
    );
}
