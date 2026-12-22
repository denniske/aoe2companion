import { useQuery } from '@tanstack/react-query';
import { View } from 'react-native';
import { Link } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';
import { faAngleRight, faHeart, faMugHot } from '@fortawesome/sharp-solid-svg-icons';
import { fetchSupportGoal } from '@app/api/support';
import { Card } from '@app/components/card';
import { Icon } from '@app/components/icon';
import { PressableOpacity } from '@app/components/pressable-opacity';
import { Text } from '@app/components/text';
import { useTranslation } from '@app/helper/translate';

export const supportGoalQueryKey = ['support', 'goal'];

export function useSupportGoal() {
    return useQuery({
        queryKey: supportGoalQueryKey,
        queryFn: fetchSupportGoal,
        staleTime: 60 * 1000,
    });
}

function goalFraction(goal: { totalEur: number; goalEur: number }) {
    return Math.min(1, goal.goalEur > 0 ? goal.totalEur / goal.goalEur : 0);
}

/**
 * Monthly goal: active monthly supporters plus this month's one-time donations, in euro.
 * With `linkToSupport` the card opens the support page, for use outside of it.
 */
export function SupportGoal({ linkToSupport }: { linkToSupport?: boolean }) {
    const getTranslation = useTranslation();
    const { data: goal, isError } = useSupportGoal();

    if (!goal && !isError) {
        return <View style={{ height: 122 }} />;
    }

    return (
        <Card className="gap-4" href={linkToSupport ? '/more/support' : undefined}>
            <ProgressRing fraction={goal ? goalFraction(goal) : 0} size={88} stroke={9} />
            <View className="flex-1 gap-0.5">
                <Text variant="label-sm" color="subtle" className="uppercase">
                    {getTranslation('support.goal.title')}
                </Text>
                {/* Without the amounts the card still leads to the support page. */}
                {!!goal && (
                    <>
                        <View className="flex-row items-baseline gap-1.5 flex-wrap">
                            <Text variant="header-lg">{Math.round(goal.totalEur)} €</Text>
                            <Text color="subtle">{getTranslation('support.goal.of', { goal: goal.goalEur })}</Text>
                        </View>
                        <View className="flex-row flex-wrap gap-x-3 gap-y-0.5 mt-1">
                            <View className="flex-row items-center gap-1">
                                <Icon icon={faHeart} size={11} color="subtle" />
                                <Text variant="body-sm" color="subtle">
                                    {getTranslation('support.goal.subscribers', { count: goal.subscribers })}
                                </Text>
                            </View>
                            <View className="flex-row items-center gap-1">
                                <Icon icon={faMugHot} size={11} color="subtle" />
                                <Text variant="body-sm" color="subtle">
                                    {getTranslation('support.goal.onetime', { amount: Math.round(goal.oneTimeEur) })}
                                </Text>
                            </View>
                        </View>
                    </>
                )}
                {!!linkToSupport && (
                    <View className="flex-row items-center gap-1 mt-1.5">
                        <Text variant="label" color="brand">
                            {getTranslation('footer.buymeacoffee')}
                        </Text>
                        <Icon icon={faAngleRight} size={12} color="brand" />
                    </View>
                )}
            </View>
        </Card>
    );
}

/** Just the ring, linking to the support page. For headers and the footer. */
export function SupportGoalRing({ size = 34 }: { size?: number }) {
    const getTranslation = useTranslation();
    const { data: goal, isError } = useSupportGoal();

    if (!goal && !isError) {
        return <View style={{ width: size, height: size }} />;
    }

    const fraction = goal ? goalFraction(goal) : 0;

    return (
        <Link href="/more/support" asChild>
            <PressableOpacity accessibilityLabel={goal ? `${getTranslation('support.goal.title')}: ${Math.round(fraction * 100)}%` : getTranslation('footer.buymeacoffee')} hitSlop={8}>
                <ProgressRing fraction={fraction} size={size} stroke={Math.max(3, Math.round(size / 9))} />
            </PressableOpacity>
        </Link>
    );
}

/** The ring fills up to the goal; a mug sits inside, the amounts are spelled out next to it or in the label. */
function ProgressRing({ fraction, size, stroke }: { fraction: number; size: number; stroke: number }) {
    const track = useCSSVariable('--color-border') as string;
    const fill = useCSSVariable('--color-gold-500') as string;
    const radius = (size - stroke) / 2;
    const circumference = 2 * Math.PI * radius;

    return (
        <View style={{ width: size, height: size }}>
            <Svg width={size} height={size}>
                <Circle cx={size / 2} cy={size / 2} r={radius} stroke={track} strokeWidth={stroke} fill="none" />
                {fraction > 0 && (
                    <Circle
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        stroke={fill}
                        strokeWidth={stroke}
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={`${circumference} ${circumference}`}
                        strokeDashoffset={circumference * (1 - fraction)}
                        // Start at 12 o'clock.
                        transform={`rotate(-90 ${size / 2} ${size / 2})`}
                    />
                )}
            </Svg>
            <View className="absolute inset-0 items-center justify-center">
                <Icon icon={faMugHot} size={Math.round(size * 0.4)} color="accent-gold-700 dark:accent-gold-400" />
            </View>
        </View>
    );
}
