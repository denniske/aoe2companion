import { Pressable, View } from 'react-native';
import { PurchasesPackage } from 'react-native-purchases';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { faCoffeePot, faCrown, faHeart, faMugHot, faMugSaucer } from '@fortawesome/sharp-solid-svg-icons';
import { Icon } from '@app/components/icon';
import { Text } from '@app/components/text';
import { useTranslation } from '@app/helper/translate';

type TierKey = 'coffee' | 'coffee_large' | 'coffee_huge' | 'supporter_monthly' | 'supporter_plus_monthly';

const TIER_ICONS: Record<TierKey, IconDefinition> = {
    coffee: faMugSaucer,
    coffee_large: faMugHot,
    coffee_huge: faCoffeePot,
    supporter_monthly: faHeart,
    supporter_plus_monthly: faCrown,
};

/**
 * Which tier a package is. Package ids are the offering's ("coffee_large"); store product ids carry an
 * app prefix and maybe a base plan ("aoe4_coffee_large", "aoe2_supporter_monthly:monthly"), so the
 * longest matching name wins.
 */
function tierOf(pkg: PurchasesPackage): TierKey | null {
    const ids = [pkg.identifier, pkg.product.identifier.split(':')[0]];
    const keys = (Object.keys(TIER_ICONS) as TierKey[]).sort((a, b) => b.length - a.length);
    for (const id of ids) {
        const key = keys.find((k) => id === k || id.endsWith('_' + k));
        if (key) return key;
    }
    return null;
}

export function isMonthly(pkg: PurchasesPackage) {
    return !!pkg.product.subscriptionPeriod;
}

/** One selectable amount: icon, tier name and price, small enough for three in a row on a phone. */
export function SupportTier({
    pkg,
    selected,
    disabled,
    onPress,
}: {
    pkg: PurchasesPackage;
    selected: boolean;
    disabled: boolean;
    onPress: () => void;
}) {
    const getTranslation = useTranslation();
    const tier = tierOf(pkg);
    const monthly = isMonthly(pkg);
    const icon = tier ? TIER_ICONS[tier] : monthly ? faHeart : faMugHot;
    const title = tier ? getTranslation(`support.tier.${tier}` as any) : pkg.product.title;

    return (
        <Pressable
            onPress={onPress}
            disabled={disabled}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected, disabled }}
            className={`flex-1 basis-0 min-w-[80px] flex-col sm:flex-row items-center gap-1 sm:gap-2 rounded-lg border px-2 py-2 transition-colors ${
                selected
                    ? 'border-gold-500 bg-gold-50 dark:border-gold-500 dark:bg-gold-950'
                    : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 hover:dark:bg-blue-800'
            } ${disabled ? 'opacity-50' : ''}`}
        >
            <View
                className={`w-7 h-7 rounded-full items-center justify-center ${
                    selected ? 'bg-gold-200 dark:bg-gold-900' : 'bg-gold-100 dark:bg-gold-950'
                }`}
            >
                <Icon icon={icon} size={14} color="accent-gold-700 dark:accent-gold-400" />
            </View>
            {/* Stacked under the icon on phones, so three still fit in a row. */}
            <View className="items-center sm:items-start sm:flex-1">
                <Text variant="label-sm" color="subtle" numberOfLines={1}>
                    {title}
                </Text>
                <Text variant="label" numberOfLines={1}>
                    {pkg.product.priceString}
                </Text>
            </View>
        </Pressable>
    );
}
