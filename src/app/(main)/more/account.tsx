import { PressableOpacity } from '@app/components/pressable-opacity';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { MyText } from '@app/view/components/my-text';
import { createStylesheet } from '../../../theming-new';
import { router, Stack } from 'expo-router';
import { ScrollView } from '@app/components/scroll-view';
import useAuth from '@/data/src/hooks/use-auth';
import Login from '@app/components/login';
import { openLink } from '@app/helper/url';
import { useAppTheme } from '@app/theming';
import {
    accountDelete,
    accountDiscordInvitation, accountRefreshAvatar,
    accountRelicVerify,
    accountUnlinkDiscord,
    accountUnlinkPatreon,
    accountUnlinkSteam,
    accountUnlinkTwitch,
    accountUnlinkYoutube,
} from '@app/api/account';
import { useAccount, useAuthProfileId, useProfileFast } from '@app/queries/all';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button } from '@app/components/button';
import { Text } from '@app/components/text';
import { useTranslation } from '@app/helper/translate';
import { Checkbox as CheckboxNew } from '@app/components/checkbox';
import { useSaveAccountMutation } from '@app/mutations/save-account';
import { useQuery } from '@tanstack/react-query';
import { Field } from '@app/components/field';
import { showAlert } from '@app/helper/alert';
import { useTwitchAuth } from '@app/helper/oauth/twitch';
import { useYoutubeAuth } from '@app/helper/oauth/youtube';
import { useDiscordAuth } from '@app/helper/oauth/discord';
import { usePatreonAuth } from '@app/helper/oauth/patreon';
import { useSteamAuth } from '@app/helper/oauth/steam';
import { useXboxAuth } from '@app/helper/oauth/xbox';
import { LinkedAoEAccount, LinkedAoECompanionAccount, LinkedAvatarAccount, LinkedPlatformAccount } from '@app/components/linked-account';
import { Icon } from '@app/components/icon';
import { faGamepad } from '@fortawesome/free-solid-svg-icons';
import { faHeart } from '@fortawesome/sharp-regular-svg-icons';
import { faDiscord, faTwitch, faYoutube } from '@fortawesome/free-brands-svg-icons';
import { faLink } from '@fortawesome/sharp-solid-svg-icons';

export default function AccountPage() {
    const getTranslation = useTranslation();
    const styles = useStyles();
    const theme = useAppTheme();

    const user = useAuth();
    const account = useAccount();
    const loggedIn = user && !user.is_anonymous && account.data;

    const saveAccountMutation = useSaveAccountMutation();

    const [relicVerification, setRelicVerification] = useState(false);
    const [discordInvitation, setDiscordInvitation] = useState('');
    const [discordInvitationError, setDiscordInvitationError] = useState('');

    const authProfileId = useAuthProfileId();
    const authProfileQuery = useProfileFast(authProfileId);
    const authProfile = authProfileQuery.data;

    const {
        data: relicVerificationData,
        isLoading,
        error,
    } = useQuery({
        queryKey: ['accountRelicVerify'],
        queryFn: accountRelicVerify,
        enabled: relicVerification,
        refetchInterval: relicVerification ? 10000 : false, // poll every 10s
    });

    const patreonPromptAsync = usePatreonAuth();
    const youtubePromptAsync = useYoutubeAuth();
    const twitchPromptAsync = useTwitchAuth();
    const discordPromptAsync = useDiscordAuth();
    const steamPromptAsync = useSteamAuth();
    const xboxPromptAsync = useXboxAuth();

    useEffect(() => {
        if (relicVerificationData?.verified) {
            setRelicVerification(false);
            account.refetch();
        }
    }, [relicVerificationData?.verified]);

    // console.log('account', account?.data);
    // console.log('accountId', account.data?.accountId);

    const toggleSharedHistory = async () => {
        saveAccountMutation.mutate({
            sharedHistory: !account?.data?.sharedHistory, // React compiler bug workaround https://github.com/facebook/react/issues/31205
        });
    };

    const refreshAvatar = async () => {
        try {
            await accountRefreshAvatar();
        } catch (error: any) {
            showAlert(getTranslation('account.error.refreshAvatar'), error.message);
        }
        await authProfileQuery.refetch();
    };

    const unlinkSteam = async () => {
        await accountUnlinkSteam();
        await account.refetch();
    };

    const unlinkPatreon = async () => {
        await accountUnlinkPatreon();
        await account.refetch();
    };

    const unlinkYoutube = async () => {
        await accountUnlinkYoutube();
        await account.refetch();
    };

    const unlinkDiscord = async () => {
        await accountUnlinkDiscord();
        await account.refetch();
    };

    const unlinkTwitch = async () => {
        await accountUnlinkTwitch();
        await account.refetch();
    };

    const updateDiscordInvitation = async (discordInvitation: string) => {
        const data = await accountDiscordInvitation(discordInvitation);
        console.log(data);
        if (data.error) {
            setDiscordInvitationError(data.error.message);
        } else {
            setDiscordInvitationError('');
            await account.refetch();
        }
    };

    const deleteAccount = async () => {
        console.log('deleteAccount');

        await accountDelete();
        await account.logout();
    };

    const showDeleteDialog = () => {
        showAlert(
            getTranslation('account.delete.title'),
            getTranslation('account.delete.note'),
            [
                { text: getTranslation('account.delete.action.cancel'), style: 'cancel' },
                { text: getTranslation('account.delete.action.delete'), onPress: deleteAccount },
            ],
            { cancelable: false }
        );
    };

    const linkedGameAccount = Boolean(account.data?.steamId || account.data?.authRelicId);
    const linkedProfile = linkedGameAccount ? authProfile : null;

    return (
        <ScrollView contentContainerClassName="min-h-full p-5">
            <Stack.Screen options={{ title: !loggedIn ? getTranslation('login.signin') : getTranslation('account.title') }} />

            {!loggedIn && (
                <View className="max-w-2xl mx-auto w-full gap-4">
                    <Text variant="body-lg" align="center">
                        An account lets you follow players and save your favorites. Your information syncs automatically across devices.
                    </Text>
                    <Login />
                </View>
            )}

            {!!(loggedIn) && (
                <View className="gap-6">
                    <View className="gap-2">
                        <Text variant="header-sm">{getTranslation('account.profileinfo')}</Text>
                        <Text variant="label">{getTranslation('account.email')}</Text>
                        <MyText style={styles.content}>{user.email}</MyText>
                    </View>

                    <View className="gap-2">
                        <Text variant="header-sm">{getTranslation('account.patreon.title')}</Text>
                        <Text variant="body">{getTranslation('account.patreon.description')}</Text>
                        {!!account.data?.patreonId && (
                            <>
                                <Text variant="label">{getTranslation('account.patreon.membershipstatus')}</Text>
                                <View className="flex-row gap-2 items-center">
                                    <Icon icon={faHeart} size={14} />
                                    <Text variant="body">{getTranslation('account.patreon.freestatus')}</Text>
                                </View>
                                <Button onPress={() => unlinkPatreon()} className={'self-start mt-2'}>
                                    {getTranslation('account.patreon.unlink')}
                                </Button>
                            </>
                        )}
                        {!account.data?.patreonId && (
                            <Button onPress={() => patreonPromptAsync()} className={'self-start'}>
                                {getTranslation('account.patreon.link')}
                            </Button>
                        )}
                    </View>

                    <View className="gap-2">
                        <Text variant="header-sm">{getTranslation('account.link.title')}</Text>

                        <Text variant="body">{getTranslation('account.link.description')}</Text>

                        {!linkedGameAccount && (
                            <Button
                                onPress={() => steamPromptAsync()}
                                // icon={()=><FontAwesome5 name="steam" size={14} color={theme.backgroundColor} />}
                                className={'self-start'}
                            >
                                {getTranslation('account.steam.link')}
                            </Button>
                        )}

                        {!linkedGameAccount && (
                            <Button
                                onPress={() => xboxPromptAsync()}
                                // icon={()=><FontAwesome5 name="xbox" size={14} color={theme.backgroundColor} />}
                                className={'self-start'}
                            >
                                {getTranslation('account.xbox.link')}
                            </Button>
                        )}

                        {!linkedGameAccount && Platform.OS !== 'web' && (
                            <Button
                                href="/more/oauth/psn"
                                // icon={()=><FontAwesome5 name="psn" size={14} color={theme.backgroundColor} />}
                                className={'self-start'}
                            >
                                {getTranslation('account.psn.link')}
                            </Button>
                        )}

                        <Text variant="body">{getTranslation('account.link.description2')}</Text>

                        {!!(relicVerification) && (
                            <>
                                <Text variant="body">{getTranslation('account.relic.link.description')}</Text>
                                <View className="flex-row gap-2">
                                    <Text variant="body">{getTranslation('account.relic.link.token', { token: relicVerificationData?.token })}</Text>
                                    <ActivityIndicator animating size="small" color="#999" />
                                </View>
                                <Text variant="body" className="text-sm">
                                    {getTranslation('account.relic.link.note')}
                                </Text>
                            </>
                        )}

                        {!linkedGameAccount && (
                            <Button onPress={() => setRelicVerification((prev) => !prev)} className={'self-start'}>
                                {!relicVerification ? getTranslation('account.relic.link') : getTranslation('account.relic.cancel')}
                            </Button>
                        )}

                        {/*{account.data?.steamId && authProfile?.platform && (*/}
                        {/*    <LinkedPlatformAccount steamId={account.data.steamId} platform={authProfile.platform} />*/}
                        {/*)}*/}
                        {/*{account.data?.authRelicId && <LinkedAoEAccount profileId={account.data.authRelicId} />}*/}

                        {!!(linkedProfile) && (
                            <LinkedAvatarAccount
                                profileId={linkedProfile.profileId}
                                avatarUrl={linkedProfile.avatarFullUrl!}
                                name={linkedProfile.name}
                                games={linkedProfile.games}
                            />
                        )}

                        {!!(account.data?.steamId || account.data?.authRelicId) && (
                            <>
                                <Button onPress={() => refreshAvatar()} className={'self-start mt-2'}>
                                    {getTranslation('account.refreshAvatar')}
                                </Button>
                            </>
                        )}

                        {!!(linkedProfile?.steamId && linkedProfile?.platform) && (
                            <LinkedPlatformAccount steamId={linkedProfile.steamId} platform={linkedProfile.platform} />
                        )}
                        {!!(linkedProfile) && <LinkedAoEAccount profileId={linkedProfile.profileId} />}
                        {!!(linkedProfile) && <LinkedAoECompanionAccount profileId={linkedProfile.profileId} />}

                        {!!(account.data?.steamId || account.data?.authRelicId) && (
                            <>
                                <Button onPress={() => unlinkSteam()} className={'self-start mt-2'}>
                                    {getTranslation('account.unlink')}
                                </Button>
                            </>
                        )}
                    </View>

                    <View className="gap-2">
                        <Text variant="header-sm">{getTranslation('account.privacy.title')}</Text>
                        <Text variant="body">{getTranslation('account.privacy.description')}</Text>

                        <View className="flex-row items-center">
                            <View className="flex-1 justify-items-start gap-y-1">
                                <MyText className="text-default">{getTranslation('account.sharedhistory')}</MyText>
                                <MyText className="text-xs">{getTranslation('account.sharedhistory.note')}</MyText>
                            </View>
                            <View className="flex-1 justify-items-start">
                                <CheckboxNew
                                    disabled={!(account.data?.steamId || account.data?.authRelicId)}
                                    checked={account?.data?.sharedHistory}
                                    onPress={toggleSharedHistory}
                                />
                            </View>
                        </View>
                    </View>

                    <View className="gap-2">
                        <Text variant="header-sm">{getTranslation('account.youtube.title')}</Text>
                        <Text variant="body">{getTranslation('account.youtube.description')}</Text>
                        {!!account.data?.youtubeChannelName && (
                            <>
                                <Text variant="label">{getTranslation('account.youtube.channel')}</Text>
                                <View className="flex-row gap-2 items-center">
                                    <Icon icon={faYoutube} size={14} />
                                    <Text variant="body">{account.data.youtubeChannelName}</Text>
                                </View>
                                <Button onPress={() => unlinkYoutube()} className={'self-start mt-2'}>
                                    {getTranslation('account.youtube.unlink')}
                                </Button>
                            </>
                        )}
                        {!account.data?.youtubeChannelName && (
                            <Button
                                onPress={() => youtubePromptAsync()}
                                // icon={()=><FontAwesome5 name="steam" size={14} color={theme.backgroundColor} />}
                                className={'self-start'}
                            >
                                {getTranslation('account.youtube.link')}
                            </Button>
                        )}
                    </View>

                    <View className="gap-2">
                        <Text variant="header-sm">{getTranslation('account.discord.title')}</Text>
                        <Text variant="body">{getTranslation('account.discord.description')}</Text>
                        {!!(account.data?.discordName) && (
                            <>
                                <Text variant="label">{getTranslation('account.discord.channel')}</Text>
                                <View className="flex-row gap-2 items-center">
                                    <Icon icon={faDiscord} size={14} />
                                    <Text variant="body">{account.data.discordName}</Text>
                                </View>

                                {!!(account.data.discordInvitation) && (
                                    <>
                                        <PressableOpacity
                                            className="flex-row gap-2 items-center"
                                            onPress={() => openLink(`https://discord.gg/${account.data.discordInvitation}`)}
                                        >
                                            <Icon icon={faLink} size={14} />
                                            <Text variant="body">{`https://discord.gg/${account.data.discordInvitation}`}</Text>
                                        </PressableOpacity>
                                    </>
                                )}

                                {!account.data.discordInvitation && (
                                    <>
                                        <Text variant="label">{getTranslation('account.discord.server')}</Text>
                                        <View className="flex-row gap-2 items-center">
                                            <Field
                                                className="w-60"
                                                placeholder={getTranslation('account.discord.placeholder.invitation')}
                                                value={discordInvitation}
                                                onChangeText={(text) => setDiscordInvitation(text)}
                                            />
                                            <Button onPress={() => updateDiscordInvitation(discordInvitation)} className={'self-start mt-2'}>
                                                {getTranslation('account.discord.save')}
                                            </Button>
                                        </View>
                                        {discordInvitationError ? <Text className="text-red-700">{discordInvitationError}</Text> : null}
                                    </>
                                )}

                                <Button onPress={() => unlinkDiscord()} className={'self-start mt-2'}>
                                    {getTranslation('account.discord.unlink')}
                                </Button>
                            </>
                        )}
                        {!account.data?.discordName && (
                            <Button
                                onPress={() => discordPromptAsync()}
                                // icon={()=><FontAwesome5 name="steam" size={14} color={theme.backgroundColor} />}
                                className={'self-start'}
                            >
                                {getTranslation('account.discord.link')}
                            </Button>
                        )}
                    </View>

                    <View className="gap-2">
                        <Text variant="header-sm">{getTranslation('account.twitch.title')}</Text>
                        <Text variant="body">{getTranslation('account.twitch.description')}</Text>
                        {!!account.data?.twitchChannel && (
                            <>
                                <Text variant="label">{getTranslation('account.twitch.channel')}</Text>
                                <View className="flex-row gap-2 items-center">
                                    <Icon icon={faTwitch} size={14} />
                                    <Text variant="body">{account.data.twitchChannel}</Text>
                                </View>
                                <Button onPress={() => unlinkTwitch()} className={'self-start mt-2'}>
                                    {getTranslation('account.twitch.unlink')}
                                </Button>
                            </>
                        )}
                        {!account.data?.twitchChannel && (
                            <Button onPress={() => twitchPromptAsync()} className={'self-start'}>
                                {getTranslation('account.twitch.link')}
                            </Button>
                        )}
                    </View>

                    <View className="gap-2">
                        <Text variant="header-sm"></Text>
                        <Button onPress={() => account.logout()} className={'self-start'}>
                            {getTranslation('account.action.logout')}
                        </Button>
                    </View>

                    <View className="gap-2">
                        <Text variant="header-sm">{getTranslation('account.management.title')}</Text>
                        <Button onPress={() => showDeleteDialog()} className={'self-start'}>
                            {getTranslation('account.action.delete')}
                        </Button>
                    </View>
                </View>
            )}
        </ScrollView>
    );
}

const useStyles = createStylesheet((theme) =>
    StyleSheet.create({
        title: {
            marginTop: 20,
            fontSize: 16,
            fontWeight: 'bold',
        },
        heading: {
            marginTop: 20,
            fontWeight: 'bold',
            marginBottom: 5,
        },
        content: {
            marginBottom: 5,
        },
    } as const)
);
