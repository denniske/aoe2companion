import { View } from 'react-native';
import { faAngleRight, faUser } from '@fortawesome/sharp-solid-svg-icons';
import { faPlaystation, faSteam, faXbox } from '@fortawesome/free-brands-svg-icons';
import useAuth from '@/data/src/hooks/use-auth';
import { Card } from '@app/components/card';
import { Icon } from '@app/components/icon';
import { Text } from '@app/components/text';
import { Image } from '@app/components/uniwind/image';
import { useAccount, useAuthProfileId, useProfileFast } from '@app/queries/all';
import { useTranslation } from '@app/helper/translate';

const PLATFORM_ICONS = { steam: faSteam, xbox: faXbox, psn: faPlaystation };

/**
 * The account entry of the More menu: the linked game profile's picture and name when Steam, Xbox
 * or PSN is linked, otherwise the email, or a sign-in prompt.
 */
export function AccountCard() {
    const getTranslation = useTranslation();
    const user = useAuth();
    const account = useAccount();
    const loggedIn = !!user && !user.is_anonymous && !!account.data;

    const linkedGameAccount = !!(account.data?.steamId || account.data?.authRelicId);
    const authProfileId = useAuthProfileId();
    const { data: profile } = useProfileFast(linkedGameAccount ? authProfileId : undefined);
    const linkedProfile = linkedGameAccount ? profile : undefined;

    const title = !loggedIn ? getTranslation('login.signin') : (linkedProfile?.name ?? getTranslation('account.title'));
    const subtitle = !loggedIn ? getTranslation('more.account.signedout') : user?.email || account.data?.email;
    const platformIcon = linkedProfile?.platform ? PLATFORM_ICONS[linkedProfile.platform] : undefined;

    return (
        <Card href="/more/account" className="gap-3">
            {linkedProfile?.avatarFullUrl ? (
                <Image source={{ uri: linkedProfile.avatarFullUrl }} className="w-12 h-12 rounded-full" />
            ) : (
                <View className="w-12 h-12 rounded-full items-center justify-center bg-gray-100 dark:bg-blue-800">
                    <Icon icon={faUser} color="brand" size={20} />
                </View>
            )}
            <View className="flex-1 gap-0.5">
                <View className="flex-row items-center gap-1.5">
                    <Text variant="header-sm" numberOfLines={1} className="shrink">
                        {title}
                    </Text>
                    {!!platformIcon && <Icon icon={platformIcon} color="subtle" size={13} />}
                </View>
                {!!subtitle && (
                    <Text variant="body-sm" color="subtle" numberOfLines={2}>
                        {subtitle}
                    </Text>
                )}
            </View>
            <Icon icon={faAngleRight} color="brand" size={20} />
        </Card>
    );
}
