import React from 'react';
import { View, ViewStyle } from 'react-native';
import { MyText } from '@app/view/components/my-text';
import { lt } from 'semver';
import { useTheme } from '../../../theming';
import { appVariants } from '../../../styles';
import { openLink } from '../../../helper/url';
import { appConfig } from '@nex/dataset';
import { Stack, useLocalSearchParams } from 'expo-router';
import { FlatList } from '@app/components/flat-list';
import { useTranslation } from '@app/helper/translate';
import { changelog, changelog4, IChange } from '@app/changelog';
import { Text } from '@app/components/text';
import { useQuery } from '@tanstack/react-query';
import { useLanguage } from '@app/queries/all';
import { changelogHash, CHANGELOG_TRANSLATIONS_URL } from '@app/changelog-hash';

interface IChangelogEntry {
    version: string;
    changes: IChange[];
}

const changelogTypeKeys: Record<IChange['type'], string> = {
    feature: 'changelog.type.feature',
    bugfix: 'changelog.type.bugfix',
    minor: 'changelog.type.minor',
};

export type IChangelogPageParams = {
    changelogLastVersionRead?: string
}

/**
 * Machine translations of the entry texts, keyed by a hash of the English text
 * (written by scripts/translate-changelog.ts). Anything missing - the file, a
 * key, or the whole request - falls back to the English text, so this never
 * holds the page back: it renders in English and switches when the file arrives.
 */
function useChangelogTranslations(language?: string) {
    const { data } = useQuery({
        queryKey: ['changelog-translations', appConfig.game, language],
        queryFn: async (): Promise<Record<string, string>> => {
            const response = await fetch(`${CHANGELOG_TRANSLATIONS_URL}/${appConfig.game}/${language}.json`);
            if (!response.ok) return {};
            return await response.json();
        },
        enabled: !!language && language !== 'en',
        staleTime: 60 * 60 * 1000,
        retry: 1,
    });
    return (text: string) => data?.[changelogHash(text)] ?? text;
}

export default function ChangelogPage() {
    const getTranslation = useTranslation();
    const translateEntry = useChangelogTranslations(useLanguage());
    const appStyles = useTheme(appVariants);
    const { changelogLastVersionRead } = useLocalSearchParams<IChangelogPageParams>();

    const labelStyle = (change: IChange): ViewStyle => {
        const colors = {
            feature: '#51A451',
            minor: '#F6C344',
            bugfix: '#44B3F6',
        };
        return {
            backgroundColor: colors[change.type],
        };
    };

    const newStyle = (): ViewStyle => {
        return {
            backgroundColor: 'orange',
        };
    };

    const formatTitle = (title: string) => {
        const parts = title.split(/(\[.+?]\([^)]+\))/);

        const texts = [];
        for (let i = 0; i < parts.length; i++) {
            if (i % 2 == 0) {
                texts.push(<MyText key={i}>{parts[i]}</MyText>);
            } else {
                const match = parts[i].match(/\[(.+)]\((.+)\)/);
                const [all, text, url] = match || [];
                texts.push(
                    <MyText key={i} style={appStyles.link} className="hover:underline" onPress={() => openLink(url)}>
                        {text}
                    </MyText>
                );
            }
        }
        return texts;
    };

    const renderItem = ({ version, changes }: IChangelogEntry) => (
        <View key={version} className="my-2 gap-y-2">
            <View className="flex-row gap-y-2">
                <Text variant="header-xs">{getTranslation('changelog.version', { version })}</Text>
                {changelogLastVersionRead && lt(changelogLastVersionRead, version) && <Text variant="header-xs" color="subtle">{getTranslation('changelog.new')}</Text>}
            </View>
            <View className="gap-y-2">
                {changes.map((change) => (
                    <View key={change.title} className="flex-row gap-x-3">
                        <View style={labelStyle(change)} className="self-start items-center px-2 py-0 w-[90px] rounded-full">
                            <Text variant="header-xs" color="white" className="!text-[13px]">{getTranslation(changelogTypeKeys[change.type] as any)}</Text>
                        </View>
                        <View className="flex-1">
                            <Text variant="label">{formatTitle(translateEntry(change.title))}</Text>
                            {!!change.content && <Text>{formatTitle(translateEntry(change.content))}</Text>}
                            {!!change.author && (() => {
                                // Split the template around the placeholder: the author can contain markdown links.
                                const [before = '', after = ''] = getTranslation('changelog.by').split('{author}');
                                return (
                                    <Text className="italic">
                                        {before}
                                        {formatTitle(change.author)}
                                        {after}
                                    </Text>
                                );
                            })()}
                        </View>
                    </View>
                ))}
            </View>
        </View>
    );

    const changelogEntries = Object.entries(appConfig.game === 'aoe2' ? changelog : changelog4).map(([version, changes]) => ({ version, changes }));
    const filteredChangelogEntries = changelogEntries.filter((e) => !e.version.includes('+'));

    return (
        <>
            <Stack.Screen options={{ title: getTranslation('changelog.title') }} />
            <FlatList
                contentContainerClassName="min-h-full p-5 pt-2.5"
                keyboardShouldPersistTaps={'always'}
                data={filteredChangelogEntries}
                renderItem={({ item, index }) => renderItem(item)}
                keyExtractor={(item, index) => index.toString()}
            />
        </>
        
    );
}
