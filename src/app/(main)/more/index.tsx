import { Card } from '@app/components/card';
import { ScrollView } from '@app/components/scroll-view';
import { Icon } from '@app/components/icon';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { Text } from '@app/components/text';
import { Href, Link, Redirect, Stack } from 'expo-router';
import { Platform, View } from 'react-native';
import React from 'react';
import { useTranslation } from '@app/helper/translate';
import { appConfig } from '@nex/dataset';
import { useShowTabBar } from '@app/hooks/use-show-tab-bar';
import { Image } from '@app/components/uniwind/image';
import { isSupportAvailable } from '@app/service/purchases';
import { SupportGoal } from '@app/components/support/support-goal';
import { faAngleRight, faCog, faExchangeAlt, faQuestionCircle } from '@fortawesome/sharp-solid-svg-icons';
import { AccountCard } from '@app/components/more/account-card';
import { DiscordCard } from '@app/components/more/discord-card';

interface MoreLink {
    icon: IconDefinition;
    title: string;
    path: Href;
}

export default function More() {
    const getTranslation = useTranslation();

    const links: MoreLink[] = [
        { icon: faCog, title: getTranslation('settings.title'), path: '/more/settings' },
        { icon: faQuestionCircle, title: getTranslation('about.title'), path: '/more/about' },
        { icon: faExchangeAlt, title: getTranslation('changelog.title'), path: '/more/changelog' },

        // { icon: faClock, title: 'Leaderboard (FlashList)', path: '/statistics/leaderboard-flashlist' },
        // { icon: faClock, title: 'Leaderboard row benchmark', path: '/statistics/leaderboard-row-benchmark' },
        // { icon: faClock, title: 'Leaderboard row flat list', path: '/statistics/leaderboard-row-flatlist' },
        // { icon: faClock, title: 'Leaderboard row skeleton list', path: '/statistics/leaderboard-row-skeleton-list' },
        // { icon: faClock, title: 'Leaderboard row window', path: '/statistics/leaderboard-row-window' },
    ];

    const showTabBar = useShowTabBar();

    if (!showTabBar) {
        return <Redirect href="/" />;
    }

    return (
        <>
            <Stack.Screen
                options={{
                    animation: 'none',
                    title: getTranslation('more.title'),
                }}
            />
            <ScrollView contentContainerClassName="p-4 gap-2">
                <AccountCard />
                {links.map(({ icon, title, path }) => (
                    <Card key={title} href={path} className="gap-3">
                        <View className="w-12 h-12 rounded-full items-center justify-center bg-gray-100 dark:bg-blue-800">
                            <Icon icon={icon} color="brand" size={20} />
                        </View>
                        <Text variant="header-sm" className="flex-1">
                            {title}
                        </Text>
                        <Icon icon={faAngleRight} color="brand" size={20} />
                    </Card>
                ))}
                <DiscordCard />
                {/* In-app purchases on iOS and Android, RevenueCat Web Billing on the web. */}
                {isSupportAvailable() && (
                    <View className="pt-4">
                        <SupportGoal linkToSupport />
                    </View>
                )}
                {Platform.OS === 'web' && (
                    // Side by side when they fit, stacked on very narrow screens.
                    <View className="flex-row flex-wrap justify-center gap-3 pt-4 pb-6">
                        <Link href={`https://play.google.com/store/apps/details?id=${appConfig.app.android.bundleId}`} target="_blank">
                            <Image source={require('../../../../assets/app-button-play-store.png')} className="h-12 w-40" contentFit="contain" />
                        </Link>
                        <Link href={`https://apps.apple.com/app/id${appConfig.app.ios.bundleId}`} target="_blank">
                            <Image source={require('../../../../assets/app-button-app-store.png')} className="h-12 w-40" contentFit="contain" />
                        </Link>
                    </View>
                )}
            </ScrollView>
        </>
    );
}
