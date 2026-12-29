import { ReactNode, useState } from 'react';
import { Linking, View } from 'react-native';
import { Stack } from 'expo-router';
import Constants from 'expo-constants';
import { appConfig } from '@nex/dataset';
import useAuth from '@/data/src/hooks/use-auth';
import { Button } from '@app/components/button';
import { DeleteAccountButton } from '@app/components/delete-account-button';
import { Link } from '@app/components/link';
import { ScrollView } from '@app/components/scroll-view';
import { Text } from '@app/components/text';

// Linked from the Google Play listing, which requires a page that names the app, shows the steps and
// says what is deleted and kept. Has to be readable without signing in. English only, like the
// privacy policy.

const EMAIL = `hello@${appConfig.hostAoeCompanion}`;

function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <View className="gap-2">
            <Text variant="header-sm">{title}</Text>
            {children}
        </View>
    );
}

function Item({ marker = '•', children }: { marker?: string; children: string }) {
    return (
        <View className="flex-row gap-2">
            <Text variant="body">{marker}</Text>
            <Text variant="body" className="flex-1">
                {children}
            </Text>
        </View>
    );
}

export default function DeleteAccountPage() {
    const user = useAuth();
    const [deleted, setDeleted] = useState(false);
    const signedIn = !!user && !user.is_anonymous;
    const appName = Constants.expoConfig?.name ?? '';

    return (
        <ScrollView contentContainerClassName="min-h-full p-5">
            <Stack.Screen options={{ title: 'Delete Account' }} />

            <View className="max-w-2xl w-full gap-6">
                <Text variant="body">
                    {`This page explains how to delete your ${appName} account and the data that belongs to it. Deletion is immediate and cannot be undone.`}
                </Text>

                {deleted ? (
                    <Section title="Deleted">
                        <Text variant="body">Your data has been deleted.</Text>
                    </Section>
                ) : signedIn ? (
                    <Section title="Delete your account">
                        <Text variant="body">{`You are signed in as ${user.email}.`}</Text>
                        <DeleteAccountButton onDeleted={() => setDeleted(true)} />
                    </Section>
                ) : (
                    <>
                        {/* The mobile app gives everyone an anonymous account; on the web there is none without a login. */}
                        {!!user && (
                            <Section title="Delete your app data">
                                <Text variant="body">
                                    You are not signed in, but the app stores your settings, followed players and favorites on our server. You can delete them here.
                                </Text>
                                <DeleteAccountButton
                                    label="Delete App Data"
                                    title="Delete App Data?"
                                    note="Your settings, followed players and favorites will be permanently deleted. This cannot be undone."
                                    onDeleted={() => setDeleted(true)}
                                />
                            </Section>
                        )}
                        <Section title="How to delete your account">
                            <Item marker="1.">Sign in to your account.</Item>
                            <Item marker="2.">Return to this page, or scroll to the end of the Account page.</Item>
                            <Item marker="3.">Press "Delete Account" and confirm.</Item>
                            <Button href="/more/account" className="self-start mt-1">
                                Sign in
                            </Button>
                        </Section>
                    </>
                )}

                {!signedIn && (
                    <Section title="If you cannot sign in">
                        <Text variant="body">
                            If you forgot your password, reset it on the sign in page. Otherwise email us from the address of your account. We will reply to that address to
                            confirm the request before we delete anything.
                        </Text>
                        <Link alt onPress={() => Linking.openURL(`mailto:${EMAIL}`)}>
                            {EMAIL}
                        </Link>
                    </Section>
                )}

                <Section title="What is deleted">
                    <Item>Your login and email address</Item>
                    <Item>Your settings, followed players and favorites</Item>
                    <Item>Your links to game, Steam, Patreon, Discord, Twitch and YouTube accounts</Item>
                    <Item>The device tokens stored in your account and the log of push notifications sent to them</Item>
                </Section>

                <Section title="What is kept">
                    <Item>
                        Donations and purchases, including the name and message you added. Email us to have them deleted. We may have to keep some records for legal reasons, such
                        as tax law.
                    </Item>
                    <Item>Public game data, such as matches and ratings. It comes from the game and is not part of your account.</Item>
                    <Item>Crash reports and performance data. They are not linked to your account.</Item>
                </Section>

                <Link alt href="/more/privacy">
                    Privacy Policy
                </Link>
            </View>
        </ScrollView>
    );
}
