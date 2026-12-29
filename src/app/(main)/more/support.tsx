import { useState } from 'react';
import { ActivityIndicator, Linking, Platform, View } from 'react-native';
import { Stack } from 'expo-router';
import Constants from 'expo-constants';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { PurchasesPackage } from 'react-native-purchases';
import { faHeart, faMugHot } from '@fortawesome/sharp-solid-svg-icons';
import { ScrollView } from '@app/components/scroll-view';
import { Text } from '@app/components/text';
import { Card } from '@app/components/card';
import { Field } from '@app/components/field';
import { Checkbox } from '@app/components/checkbox';
import { Button } from '@app/components/button';
import { Link } from '@app/components/link';
import { SupportGoal, supportGoalQueryKey } from '@app/components/support/support-goal';
import { SupporterList, supportersQueryKey } from '@app/components/support/supporter-list';
import { isMonthly, SupportTier } from '@app/components/support/support-tier';
import { useTranslation } from '@app/helper/translate';
import { showAlert } from '@app/helper/alert';
import { postSupportIntent, postSupportSync } from '@app/api/support';
import { getSupportAppUserId, getSupportPackages, isSupportAvailable, purchaseSupportPackage, setSupportAttributes, supportProductId } from '@app/service/purchases';

// Apple's standard licence agreement: it applies because App Store Connect has no custom one.
const APPLE_TERMS_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

type PurchaseResult = { status: 'bought'; appUserId: string } | { status: 'cancelled' } | { status: 'failed'; message?: string };

// Outside the component: React Compiler cannot compile this try/catch and would skip the whole page.
async function purchase(pkg: PurchasesPackage, from: { name?: string; message?: string; anonymous: boolean }): Promise<PurchaseResult> {
    try {
        const appUserId = await getSupportAppUserId();
        // Sent first, so the name and message are waiting when RevenueCat reports the purchase.
        // A failure here should not block the purchase itself.
        await postSupportIntent({ appUserId, productId: supportProductId(pkg), ...from }).catch((e) => console.warn('support intent failed', e));
        await setSupportAttributes({ anonymous: from.anonymous }).catch((e) => console.warn('support attributes failed', e));

        return (await purchaseSupportPackage(pkg)) ? { status: 'bought', appUserId } : { status: 'cancelled' };
    } catch (e: any) {
        return { status: 'failed', message: e?.message };
    }
}

export default function SupportPage() {
    const getTranslation = useTranslation();
    const queryClient = useQueryClient();
    const [name, setName] = useState('');
    const [message, setMessage] = useState('');
    const [anonymous, setAnonymous] = useState(false);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [buying, setBuying] = useState(false);

    const available = isSupportAvailable();
    const { data: packages, error: packagesError } = useQuery({
        queryKey: ['support', 'packages'],
        queryFn: getSupportPackages,
        enabled: available,
        staleTime: Infinity,
    });

    const all = packages ? [...packages.oneTime, ...packages.monthly] : [];
    // The small coffee is preselected: the cheapest one-time option comes first.
    const selected = all.find((p) => p.identifier === selectedId) ?? all[0];

    const buy = async (pkg: PurchasesPackage) => {
        if (buying) return;
        setBuying(true);
        const result = await purchase(pkg, { name: name.trim() || undefined, message: message.trim() || undefined, anonymous });
        setBuying(false);

        if (result.status === 'failed') {
            showAlert(getTranslation('support.error'), result.message);
        } else if (result.status === 'bought') {
            setMessage('');
            showAlert(getTranslation('support.thanks.title'), getTranslation('support.thanks.message'));
            // The backend learns about purchases by asking RevenueCat; a failure here is caught up
            // by its scheduled resync, so it is not worth bothering the supporter with.
            postSupportSync(result.appUserId)
                .catch((e) => console.warn('support sync failed', e))
                .finally(() => {
                    queryClient.invalidateQueries({ queryKey: supportGoalQueryKey });
                    queryClient.invalidateQueries({ queryKey: supportersQueryKey });
                });
        }
    };

    // Both rows get the same number of columns, so the monthly tiles line up under the one-time ones.
    const columns = Math.max(packages?.oneTime.length ?? 0, packages?.monthly.length ?? 0);

    const appName = Constants.expoConfig?.name ?? '';
    const selectedPrice = selected
        ? isMonthly(selected)
            ? getTranslation('support.permonth', { price: selected.product.priceString })
            : selected.product.priceString
        : '';

    return (
        <ScrollView contentContainerClassName="min-h-full items-center p-5 gap-y-6">
            <Stack.Screen options={{ title: getTranslation('footer.buymeacoffee') }} />

            <View className="w-full max-w-xl gap-y-5">
                <Text>{getTranslation('support.intro', { app: appName })}</Text>

                <SupportGoal />

                {!available || packagesError ? (
                    <Text color="subtle">{getTranslation('support.unavailable')}</Text>
                ) : !packages ? (
                    <ActivityIndicator />
                ) : (
                    <Card direction="vertical" className="gap-4">
                        <TierRow
                            title={getTranslation('support.onetime')}
                            packages={packages.oneTime}
                            columns={columns}
                            selected={selected}
                            disabled={buying}
                            onSelect={setSelectedId}
                        />
                        <TierRow
                            title={getTranslation('support.monthly')}
                            packages={packages.monthly}
                            columns={columns}
                            selected={selected}
                            disabled={buying}
                            onSelect={setSelectedId}
                        />

                        <View className="gap-2 pt-1">
                            <Text variant="label" color="subtle" className="uppercase">
                                {getTranslation('support.message.title')}
                            </Text>
                            <Field placeholder={getTranslation('support.name')} value={name} onChangeText={setName} maxLength={60} />
                            <Field
                                placeholder={getTranslation('support.message')}
                                value={message}
                                onChangeText={setMessage}
                                maxLength={500}
                                multiline
                                numberOfLines={3}
                                style={{ minHeight: 72 }}
                            />
                            <Checkbox checked={anonymous} onPress={() => setAnonymous(!anonymous)} text={getTranslation('support.anonymous')} />
                        </View>

                        {buying ? (
                            <View className="h-10 items-center justify-center">
                                <ActivityIndicator />
                            </View>
                        ) : (
                            <Button
                                size="large"
                                align="center"
                                icon={selected && isMonthly(selected) ? faHeart : faMugHot}
                                disabled={!selected}
                                onPress={selected ? () => buy(selected) : undefined}
                            >
                                {getTranslation('support.button', { amount: selectedPrice })}
                            </Button>
                        )}

                        {/* App Review wants both links where subscriptions are sold. */}
                        <View className="flex-row flex-wrap items-center justify-center gap-x-4 gap-y-1">
                            {Platform.OS === 'ios' && (
                                <Link alt onPress={() => Linking.openURL(APPLE_TERMS_URL)}>
                                    {getTranslation('about.legal.termsofuse')}
                                </Link>
                            )}
                            <Link alt href="/more/privacy">
                                {getTranslation('about.legal.privacypolicy')}
                            </Link>
                        </View>
                    </Card>
                )}
            </View>

            <View className="items-center gap-y-3 w-full">
                <Text variant="header-xs">{getTranslation('about.heading.supporters')}</Text>
                <SupporterList variant="feed" />
            </View>
        </ScrollView>
    );
}

function TierRow({
    title,
    packages,
    columns,
    selected,
    disabled,
    onSelect,
}: {
    title: string;
    packages: PurchasesPackage[];
    columns: number;
    selected?: PurchasesPackage;
    disabled: boolean;
    onSelect: (identifier: string) => void;
}) {
    if (!packages.length) return null;
    return (
        <View className="gap-1.5" accessibilityRole="radiogroup">
            <Text variant="label" color="subtle" className="uppercase">
                {title}
            </Text>
            <View className="flex-row flex-wrap gap-2">
                {packages.map((pkg) => (
                    <SupportTier
                        key={pkg.identifier}
                        pkg={pkg}
                        selected={selected?.identifier === pkg.identifier}
                        disabled={disabled}
                        onPress={() => onSelect(pkg.identifier)}
                    />
                ))}
                {Array.from({ length: columns - packages.length }, (_, i) => (
                    <View key={i} className="flex-1 basis-0 min-w-[80px] px-2 border border-transparent" />
                ))}
            </View>
        </View>
    );
}
