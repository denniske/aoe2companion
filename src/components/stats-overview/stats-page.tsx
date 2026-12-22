import { ScrollView } from '@app/components/scroll-view';
import { Text } from '@app/components/text';
import { useTranslation } from '@app/helper/translate';
import { Stack } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

// Shared shell for the statistics detail pages: an optional one-line description and the scope every
// number on the page shares. The title is only set on the screen; the web layout and the native
// header both render it already.
export const StatsPage: React.FC<{ title: string; description?: string; matches?: number | null; mirrorsExcluded?: boolean; children: React.ReactNode }> = ({
    title,
    description,
    matches,
    mirrorsExcluded = true,
    children,
}) => {
    const getTranslation = useTranslation();
    return (
        <ScrollView contentContainerClassName="py-4 gap-4 px-4">
            <Stack.Screen options={{ title }} />
            <View className="gap-1">
                {!!description && (
                    <Text variant="body" color="subtle">
                        {description}
                    </Text>
                )}
                <Text variant="body-xs" color="subtle">
                    {getTranslation('statistics.scope.ranked1v1Last30')}
                    {matches ? ` · ${getTranslation('statistics.scope.matchCount', { matches: matches.toLocaleString() })}` : ''}
                    {mirrorsExcluded ? ` · ${getTranslation('statistics.scope.mirrorsExcluded')}` : ''}
                </Text>
            </View>
            {children}
        </ScrollView>
    );
};
