import { Platform, Pressable, View } from 'react-native';
import { isSupportAvailable } from '@app/service/purchases';
import cn from 'classnames';
import { containerClassName } from '@app/styles';
import { Text } from './text';
import { Href, Link as ExpoLink, router } from 'expo-router';
import { appConfig, dataset } from '@nex/dataset';
import { Link } from './link';
import { useTranslation } from '@app/helper/translate';
import { Image } from './uniwind/image';
import { SupportGoalRing } from './support/support-goal';

export const Footer: React.FC = () => {
    const getTranslation = useTranslation();

    return (
        <View className="bg-[#F3EFE6] dark:bg-blue-900 mt-2">
            <View className={cn('py-4 flex-row items-center', containerClassName)}>
                <ExpoLink
                    className="flex-row items-center gap-4 lg:pr-4 xl:pr-8 hidden lg:flex"
                    href="/"
                >
                    <Image source={dataset.appIconData} className="w-12 h-12 rounded shadow-blue-50 shadow-xs dark:shadow-none" />

                    <Text variant="header-lg" color="subtle">
                        {appConfig.app.name}
                    </Text>
                </ExpoLink>

                <View className="flex-2 flex-row justify-around">
                    <Link color="subtle" href="/more/about">
                        {getTranslation('about.title')}
                    </Link>
                    <Link color="subtle" href="/more/changelog">
                        {getTranslation('changelog.title')}
                    </Link>
                    <Link color="subtle" href="/more/privacy">
                        {getTranslation('privacy.title')}
                    </Link>
                    <Link color="subtle" href="/more/api">
                        {getTranslation('api.title')}
                    </Link>
                </View>

                {Platform.OS === 'web' && (
                    <View className="flex-3 flex-row justify-around items-center gap-2">
                        <a href="https://discord.gg/gCunWKx" target="_blank">
                            <img src="https://img.shields.io/discord/727175083977736262.svg?label=Discord&logo=discord&logoColor=ffffff&labelColor=7289DA&color=2c2f33" />
                        </a>
                        {/* Buy Me a Coffee stays until RevenueCat Web Billing is set up. */}
                        {isSupportAvailable() ? (
                            <View className="flex-row items-center gap-2">
                                <SupportGoalRing size={30} />
                                <Link color="subtle" href="/more/support">
                                    {getTranslation('footer.buymeacoffee')}
                                </Link>
                            </View>
                        ) : (
                            <a href="https://www.buymeacoffee.com/denniskeil" target="_blank">
                                <img src="https://img.shields.io/endpoint.svg?url=https%3A%2F%2Fshields-io-buymeacoffee.vercel.app%2Fapi%3Fusername%3Ddenniskeil" />
                            </a>
                        )}
                        <a href="https://github.com/denniske/aoe2companion" target="_blank">
                            <img src={`https://img.shields.io/badge/github-aoe2companion-brightgreen?label=Github&logo=github`} />
                        </a>
                    </View>
                )}
            </View>

            <View className={cn(containerClassName, 'py-4 flex-row gap-4 justify-center')}>
                <ExpoLink
                    href={`https://play.google.com/store/apps/details?id=${appConfig.app.android.bundleId}`}
                    target="_blank"
                    className="flex flex-1 flex-row items-end"
                >
                    <Image
                        source={require('../../assets/app-button-play-store.png')}
                        className="h-12 flex-1 object-contain"
                        contentFit="contain"
                        contentPosition="right"
                    />
                </ExpoLink>
                <ExpoLink
                    href={`https://apps.apple.com/app/id${appConfig.app.ios.bundleId}`}
                    target="_blank"
                    className="flex flex-1 flex-row items-start"
                >
                    <Image
                        contentPosition="left"
                        source={require('../../assets/app-button-app-store.png')}
                        className="h-12 flex-1 object-contain"
                        contentFit="contain"
                    />
                </ExpoLink>
            </View>

            <View className={cn(containerClassName, 'py-4 web:max-w-3xl! justify-center')}>
                <Text variant="body-sm" color="subtle" align="center" className="inline-block">
                    {getTranslation('legal.disclaimer.prefix', { app: appConfig.hostAoeCompanion })}
                    <ExpoLink
                        className="text-subtle underline"
                        target="_blank"
                        href="https://www.xbox.com/en-US/developers/rules"
                        rel="noreferrer noopener"
                    >
                        Game Content Usage Rules
                    </ExpoLink>
                    {getTranslation('legal.disclaimer.middle')}
                    <ExpoLink className="text-subtle underline" target="_blank" href={appConfig.ms.url as Href} rel="noreferrer noopener">
                        {appConfig.ms.name}
                    </ExpoLink>
                    {getTranslation('legal.disclaimer.suffix')}
                </Text>
            </View>
        </View>
    );
};
