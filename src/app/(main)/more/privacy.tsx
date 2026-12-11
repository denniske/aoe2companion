import React from 'react';
import Constants from 'expo-constants';
import { Stack } from 'expo-router';
import { useTranslation } from '@app/helper/translate';
import { Linking, Text, View } from 'react-native';
import { ScrollView } from '@app/components/scroll-view';

const GAME = (Constants.expoConfig?.scheme as string) || '';

const LinkText = ({ url, children }: { url: string; children: string }) => (
    <Text
        className="text-blue-500 underline"
        onPress={() => Linking.openURL(url)}
    >
        {children}
    </Text>
);

export default function PrivacyPage() {
    const getTranslation = useTranslation();
    return (
        <ScrollView className="flex-1 px-4 py-6">
            <Stack.Screen options={{ title: getTranslation('privacy.title') }} />

            <Text className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                {getTranslation('privacy.effectiveDate')}
            </Text>

            <Text className="text-base text-gray-800 dark:text-gray-300 mb-4">
                {getTranslation('privacy.intro', { GAME })}
            </Text>

            <Text className="text-base text-gray-800 dark:text-gray-300 mb-4">
                {getTranslation('privacy.inform.before', { GAME })}
                <LinkText url="https://www.termsfeed.com/">TermsFeed</LinkText>
                {getTranslation('privacy.inform.after')}
            </Text>

            <Text className="text-base text-gray-800 dark:text-gray-300 mb-6">
                {getTranslation('privacy.useData')}
            </Text>

            {/* Definitions */}
            <Text className="text-black dark:text-white text-xl font-bold mb-3">{getTranslation('privacy.definitions.title')}</Text>

            <View className="mb-4 space-y-2">
                <Text className="text-black dark:text-white font-semibold">{getTranslation('privacy.def.service.title')}</Text>
                <Text className="text-gray-700 dark:text-gray-300">
                    {getTranslation('privacy.def.service.body', { GAME })}
                </Text>

                <Text className="text-black dark:text-white font-semibold">{getTranslation('privacy.def.personal.title')}</Text>
                <Text className="text-gray-700 dark:text-gray-300">
                    {getTranslation('privacy.def.personal.body')}
                </Text>

                <Text className="text-black dark:text-white font-semibold">{getTranslation('privacy.def.usage.title')}</Text>
                <Text className="text-gray-700 dark:text-gray-300">
                    {getTranslation('privacy.def.usage.body')}
                </Text>

                <Text className="text-black dark:text-white font-semibold">{getTranslation('privacy.def.cookies.title')}</Text>
                <Text className="text-gray-700 dark:text-gray-300">
                    {getTranslation('privacy.def.cookies.body')}
                </Text>
            </View>

            {/* Information Collection */}
            <Text className="text-black dark:text-white text-xl font-bold mb-3">
                {getTranslation('privacy.collection.title')}
            </Text>

            <Text className="text-base text-gray-800 dark:text-gray-300 mb-4">
                {getTranslation('privacy.collection.intro')}
            </Text>

            <Text className="text-black dark:text-white text-lg font-semibold mb-2">
                {getTranslation('privacy.collection.types')}
            </Text>

            <Text className="text-black dark:text-white text-base font-semibold mb-1">{getTranslation('privacy.collection.personal.title')}</Text>
            <Text className="text-gray-700 dark:text-gray-300 mb-2">
                {getTranslation('privacy.collection.personal.body')}
            </Text>

            <Text className="ml-2 text-gray-700 dark:text-gray-300 mb-4">
                {getTranslation('privacy.collection.cookiesUsage')}
            </Text>

            <Text className="text-black dark:text-white text-base font-semibold mb-1">{getTranslation('privacy.collection.usage.title')}</Text>
            <Text className="text-gray-700 dark:text-gray-300 mb-4">
                {getTranslation('privacy.collection.usage.body')}
            </Text>

            {/* Cookies */}
            <Text className="text-black dark:text-white text-base font-semibold mb-1">
                {getTranslation('privacy.collection.tracking.title')}
            </Text>
            <Text className="text-gray-700 dark:text-gray-300 mb-2">
                {getTranslation('privacy.collection.tracking.body')}
            </Text>

            <Text className="text-gray-700 dark:text-gray-300 mb-2">
                {getTranslation('privacy.collection.cookieExamples')}
            </Text>

            <Text className="ml-2 text-gray-700 dark:text-gray-300">{getTranslation('privacy.cookie.session')}</Text>
            <Text className="ml-2 text-gray-700 dark:text-gray-300">{getTranslation('privacy.cookie.preference')}</Text>
            <Text className="ml-2 text-gray-700 dark:text-gray-300 mb-4">{getTranslation('privacy.cookie.security')}</Text>

            {/* Google OAuth */}
            <Text className="text-black dark:text-white text-base font-semibold mb-1">
                {getTranslation('privacy.google.title')}
            </Text>
            <Text className="text-gray-700 dark:text-gray-300 mb-4">
                {getTranslation('privacy.google.body')}
            </Text>

            <Text className="text-black dark:text-white font-semibold mb-1">{getTranslation('privacy.google.accessed.title')}</Text>
            <Text className="ml-2 text-gray-700 dark:text-gray-300">{getTranslation('privacy.google.accessed.id')}</Text>
            <Text className="ml-2 text-gray-700 dark:text-gray-300">{getTranslation('privacy.google.accessed.name')}</Text>
            <Text className="ml-2 text-gray-700 dark:text-gray-300 mb-4">
                {getTranslation('privacy.google.accessed.url')}
            </Text>

            <Text className="text-black dark:text-white font-semibold mb-1">{getTranslation('privacy.google.use.title')}</Text>
            <Text className="text-gray-700 dark:text-gray-300 mb-4">
                {getTranslation('privacy.google.use.body')}
            </Text>

            <Text className="text-black dark:text-white font-semibold mb-1">{getTranslation('privacy.google.retention.title')}</Text>
            <Text className="text-gray-700 dark:text-gray-300 mb-4">
                {getTranslation('privacy.google.retention.body')}
            </Text>

            <Text className="text-black dark:text-white font-semibold mb-1">{getTranslation('privacy.google.deletion.title')}</Text>
            <Text className="text-gray-700 dark:text-gray-300 mb-4">
                {getTranslation('privacy.google.deletion.body')}
            </Text>

            <Text className="text-black dark:text-white font-semibold mb-1">{getTranslation('privacy.google.sharing.title')}</Text>
            <Text className="text-gray-700 dark:text-gray-300 mb-4">
                {getTranslation('privacy.google.sharing.body')}
            </Text>

            <Text className="text-black dark:text-white font-semibold mb-1">{getTranslation('privacy.protection.title')}</Text>
            <Text className="text-gray-700 dark:text-gray-300 mb-4">
                {getTranslation('privacy.protection.body')}
            </Text>

            {/* Use of Data */}
            <Text className="text-black dark:text-white text-xl font-bold mb-3">{getTranslation('privacy.use.title')}</Text>
            <Text className="ml-2 text-gray-700 dark:text-gray-300">{getTranslation('privacy.use.provide')}</Text>
            <Text className="ml-2 text-gray-700 dark:text-gray-300">{getTranslation('privacy.use.support')}</Text>
            <Text className="ml-2 text-gray-700 dark:text-gray-300">{getTranslation('privacy.use.improve')}</Text>
            <Text className="ml-2 text-gray-700 dark:text-gray-300 mb-4">
                {getTranslation('privacy.use.detect')}
            </Text>

            {/* Security */}
            <Text className="text-black dark:text-white text-xl font-bold mb-3">{getTranslation('privacy.security.title')}</Text>
            <Text className="text-gray-700 dark:text-gray-300 mb-4">
                {getTranslation('privacy.security.body')}
            </Text>

            {/* Links */}
            <Text className="text-black dark:text-white text-xl font-bold mb-3">{getTranslation('privacy.links.title')}</Text>
            <Text className="text-gray-700 dark:text-gray-300 mb-4">
                {getTranslation('privacy.links.body')}
            </Text>

            {/* Children */}
            <Text className="text-black dark:text-white text-xl font-bold mb-3">{getTranslation('privacy.children.title')}</Text>
            <Text className="text-gray-700 dark:text-gray-300 mb-4">
                {getTranslation('privacy.children.body')}
            </Text>

            {/* Changes */}
            <Text className="text-black dark:text-white text-xl font-bold mb-3">
                {getTranslation('privacy.changes.title')}
            </Text>
            <Text className="text-gray-700 dark:text-gray-300 mb-4">
                {getTranslation('privacy.changes.body')}
            </Text>

            {/* Contact */}
            <Text className="text-black dark:text-white text-xl font-bold mb-3">{getTranslation('privacy.contact.title')}</Text>
            <Text className="text-gray-700 dark:text-gray-300">
                {getTranslation('privacy.contact.body', { GAME })}
            </Text>
        </ScrollView>
    );
}
