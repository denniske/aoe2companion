import { PressableOpacity } from '@app/components/pressable-opacity';
import { IProfileResult, IProfilesResultProfile } from '@app/api/helper/api.types';
import { useIsLiveOnTwitch } from '@app/api/twitch';
import { AvatarBadge, AvatarLiveRing } from '@app/components/avatar-badge';
import { Icon } from '@app/components/icon';
import { OutlinedIcon } from '@app/components/outlined-icon';
import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import { HeaderTitle } from '@app/components/header-title';
import { CountryImage } from '@app/view/components/country-image';
import { Country, formatAgo } from '@nex/data';
import { Text } from '@app/components/text';
import { useAccount, useAuthProfileId } from '@app/queries/all';
import { useFollowMutation } from '@app/mutations/follow';
import { useUnfollowMutation } from '@app/mutations/unfollow';
import { useSaveAccountMutation } from '@app/mutations/save-account';
import { useUnlinkSteamMutation } from '@app/mutations/unlink-steam';
import { useTournamentPlayer } from '@app/api/tournaments';
import { TournamentPlayerPopup } from '@app/view/tournaments/player-popup';
import { BottomSheet } from '@app/view/bottom-sheet';
import { MyText } from '@app/view/components/my-text';
import { Link as StyledLink } from '@app/components/link';
import { Image } from '@/src/components/uniwind/image';
import { getCountryName } from '@app/helper/flags';
import { MenuNew } from '@app/components/menu';
import { useTranslation } from '@app/helper/translate';
import { showAlert } from '@app/helper/alert';
import { LinkedAoEAccount, LinkedAoECompanionAccount, LinkedPlatformAccount } from '@app/components/linked-account';
import { UserLoginWrapper } from '@app/components/user-login-wrapper';
import { Skeleton } from '@app/components/skeleton';

import { faBell, faBellSlash, faCheckCircle, faFamily, faHeart as faHeartSolid, faLink, faUserTimes } from '@fortawesome/sharp-solid-svg-icons';
import { faHeart as faHeartRegular } from '@fortawesome/sharp-regular-svg-icons';

interface UserMenuProps {
    profile?: IProfilesResultProfile;
    fullProfile?: IProfileResult;
}

// Due to some bug in expo-router we cannot use useLocalSearchParams
// so we need to pass the params as a prop
export function UserMenu({ profile, fullProfile }: UserMenuProps) {
    const getTranslation = useTranslation();
    const profileId = profile?.profileId;
    const authProfileId = useAuthProfileId();
    const [linkedProfilesVisible, setLinkedProfilesVisible] = useState(false);
    const [linksVisible, setLinksVisible] = useState(false);

    const { data: account } = useAccount();

    const followEntry = account?.followedPlayers.find((f) => f.profileId === profileId);
    const followingThisUser = !!followEntry;
    const subscribedToThisUser = followEntry?.subscribed ?? false;

    const followMutation = useFollowMutation();
    const unfollowMutation = useUnfollowMutation();

    // Tapping the heart cycles through three states:
    // 1. not following        -> follow + subscribe to match notifications
    // 2. following + subscribed -> keep following but unsubscribe
    // 3. following + unsubscribed -> unfollow
    const onPressFollow = () => {
        if (!followingThisUser) {
            followMutation.mutate({ profileIds: [profileId!], subscribed: true });
        } else if (subscribedToThisUser) {
            followMutation.mutate({ profileIds: [profileId!], subscribed: false });
        } else {
            unfollowMutation.mutate([profileId!]);
        }
    };

    const saveAccountMutation = useSaveAccountMutation();
    const unlinkSteamMutation = useUnlinkSteamMutation();

    const router = useRouter();

    const showResetOrUnlinkDialog = () => {
        if (account?.steamId || account?.authRelicId) {
            showAlert(
                getTranslation('main.profile.unlink.title'),
                getTranslation('main.profile.unlink.note'),
                [
                    { text: getTranslation('main.profile.unlink.action.cancel'), style: 'cancel' },
                    { text: getTranslation('main.profile.unlink.action.reset'), onPress: unlinkSteam },
                ],
                { cancelable: false }
            );
        } else {
            showAlert(
                getTranslation('main.profile.reset.title'),
                getTranslation('main.profile.reset.note'),
                [
                    { text: getTranslation('main.profile.reset.action.cancel'), style: 'cancel' },
                    { text: getTranslation('main.profile.reset.action.reset'), onPress: resetUser },
                ],
                { cancelable: false }
            );
        }
    };

    const unlinkSteam = async () => {
        unlinkSteamMutation.mutate();
        router.replace('/players/select');
    };

    const resetUser = async () => {
        saveAccountMutation.mutate({ profileId: null });
        router.replace('/players/select');
    };

    if (!profileId || !profile || !fullProfile) {
        return (
            <View className="flex flex-row gap-2">
                <Skeleton className="w-8 h-5" alt />
                <Skeleton className="w-8 h-5" alt />
            </View>
        );
    }

    return (
        <View className="flex flex-row gap-2">
            {fullProfile && fullProfile.linkedProfiles && fullProfile.linkedProfiles.length > 0 && (
                <MenuNew
                    contentStyle={{
                        padding: 15,
                        paddingTop: 15,
                        paddingBottom: 15,
                        marginTop: 30,
                        left: 'auto',
                    }}
                    visible={linkedProfilesVisible}
                    onDismiss={() => setLinkedProfilesVisible(false)}
                    anchor={
                        <PressableOpacity className="w-8 items-center justify-center" onPress={() => setLinkedProfilesVisible(true)}>
                            <Icon icon={faFamily} color="brand" size={20} />
                        </PressableOpacity>
                    }
                >
                    <View className="w-60">
                        <View className="gap-3">
                            <Text variant="header-sm">{getTranslation('main.profile.linkedprofiles')}</Text>

                            {fullProfile.linkedProfiles.map((linkedProfile) => {
                                return (
                                    <Link asChild href={`/players/${linkedProfile.profileId}`} key={linkedProfile.profileId}>
                                        <PressableOpacity
                                            className="flex-row gap-2 items-center w-full overflow-hidden"
                                            onPress={() => setLinkedProfilesVisible(false)}
                                        >
                                            <Image source={{ uri: linkedProfile.avatarMediumUrl }} className="w-5 h-5 rounded-full" />
                                            <View className="flex-1">
                                                <View className="flex-row gap-2 items-center">
                                                    <Text variant="body">{linkedProfile.name}</Text>
                                                    {!!(linkedProfile.verified) && <Icon icon={faCheckCircle} color="brand" size={14} />}
                                                    {!linkedProfile.verified && linkedProfile.shared && <Icon icon={faFamily} color="brand" size={14} />}
                                                    {!!linkedProfile.clan && (
                                                        <MyText>
                                                            {' '}
                                                            ({getTranslation('main.profile.clan')}: {linkedProfile.clan})
                                                        </MyText>
                                                    )}
                                                </View>
                                                {!!linkedProfile.sharedDate && (
                                                    <Text variant="body-xs" color="subtle">{formatAgo(linkedProfile.sharedDate)}</Text>
                                                )}
                                            </View>
                                        </PressableOpacity>
                                    </Link>
                                );
                            })}

                            {!fullProfile?.verified && fullProfile?.shared && (
                                <View className="flex-row items-center gap-x-2">
                                    <Icon icon={faFamily} color="brand" size={14} />
                                    <MyText>{getTranslation('main.profile.steamfamilysharing')}</MyText>
                                </View>
                            )}
                        </View>
                    </View>
                </MenuNew>
            )}

            <MenuNew
                contentStyle={{
                    padding: 15,
                    paddingTop: 15,
                    paddingBottom: 15,
                    marginTop: 30,
                    left: 'auto',
                }}
                visible={linksVisible}
                onDismiss={() => setLinksVisible(false)}
                anchor={
                    <PressableOpacity className="w-8 items-center justify-center" onPress={() => setLinksVisible(true)} hitSlop={10}>
                        <Icon icon={faLink} color="brand" size={20} />
                    </PressableOpacity>
                }
            >
                <View className="w-60">
                    <View className="gap-3">
                        {!!(profile?.steamId && profile?.platform) && <LinkedPlatformAccount steamId={profile?.steamId} platform={profile?.platform} />}
                        {!!(profileId) && <LinkedAoEAccount profileId={profileId} />}
                        {!!(profileId) && <LinkedAoECompanionAccount profileId={profileId} />}
                    </View>
                </View>
            </MenuNew>

            {profileId === authProfileId ? (
                <PressableOpacity onPress={showResetOrUnlinkDialog} hitSlop={10}>
                    <Icon icon={faUserTimes} size={20} color="subtle" />
                </PressableOpacity>
            ) : (
                <UserLoginWrapper
                    Component={PressableOpacity}
                    className="w-8 items-center justify-center"
                    hitSlop={10}
                    onPress={onPressFollow}
                >
                    <View className="relative">
                        <Icon icon={followingThisUser ? faHeartSolid : faHeartRegular} size={20} color="accent-[#ef4444]" />
                        {followingThisUser && (
                            <View className="absolute -bottom-[3px] -right-[3px] h-3.5 w-3.5 items-center justify-center">
                                <OutlinedIcon
                                    icon={subscribedToThisUser ? faBell : faBellSlash}
                                    size={9}
                                    colorClassName="accent-black dark:accent-white"
                                    outlineColorClassName="accent-gold-50 dark:accent-blue-950"
                                />
                            </View>
                        )}
                    </View>
                </UserLoginWrapper>
            )}
        </View>
    );
}

/**
 * The profile picture with its badge, and a ring while the player is streaming. Pressing it opens a verified player's Liquipedia info, and for everyone else
 * (or when Liquipedia has no such player) the picture in full size.
 */
function ProfilePicture({ profile }: { profile: IProfilesResultProfile }) {
    const authProfileId = useAuthProfileId();
    const isLiveOnTwitch = useIsLiveOnTwitch();
    const [isPopupVisible, setIsPopupVisible] = useState(false);
    const liquipediaId = profile.verified ? profile.socialLiquipedia : undefined;
    const { isError } = useTournamentPlayer(liquipediaId);
    const popupProps = { title: profile.name, isActive: isPopupVisible, onClose: () => setIsPopupVisible(false) };

    return (
        <>
            <PressableOpacity
                onPress={() => setIsPopupVisible(true)}
                disabled={!liquipediaId && !profile.avatarFullUrl}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={profile.name}
            >
                <Image source={{ uri: profile.avatarFullUrl }} className="rounded-full w-[38px] h-[38px]" />
                {isLiveOnTwitch(profile.socialTwitchChannel) && <AvatarLiveRing />}
                <AvatarBadge isMe={profile.profileId === authProfileId} verified={profile.verified} size={14} surface="page" />
            </PressableOpacity>

            {liquipediaId && !isError ? (
                <TournamentPlayerPopup id={liquipediaId} {...popupProps} />
            ) : (
                <BottomSheet {...popupProps} closeButton>
                    <View className="items-center pt-6 pb-2">
                        <Image
                            source={{ uri: profile.avatarFullUrl }}
                            style={{ width: '100%', maxWidth: 320, aspectRatio: 1, borderRadius: 8 }}
                            contentFit="contain"
                        />
                    </View>
                </BottomSheet>
            )}
        </>
    );
}

export function UserTitle({ profile }: UserMenuProps) {
    const getTranslation = useTranslation();

    return (
        <HeaderTitle
            iconComponent={
                profile ? (
                    <ProfilePicture key={profile.profileId} profile={profile} />
                ) : (
                    <Skeleton alt className="rounded-full w-[38px] h-[38px]" />
                )
            }
            title={profile?.name || ''}
            subtitle={
                <>
                    <CountryImage style={{ fontSize: 14 }} country={profile?.country} />
                    <Text> {getCountryName(profile?.country as Country)}</Text>
                    {profile?.clan ? (
                        <Text>
                            , <StyledLink href={`/clans/${profile.clan}`} variant="body">
                                {getTranslation('main.profile.clan')} {profile.clan}
                            </StyledLink>
                        </Text>
                    ) : null}
                </>
            }
        />
    );
}

// isVerified &&
// !isMainAccount && (
//     <Text variant="label" numberOfLines={1} allowFontScaling={false}>
//         <Link href={`/players/${verifiedPlayer?.platforms.rl?.[0]}`}>
//             {verifiedPlayer?.name}
//         </Link>{' '}
//         - Alternate account
//     </Text>
// )
