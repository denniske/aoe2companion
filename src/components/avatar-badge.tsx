import { Icon } from '@app/components/icon';
import { faCircleCheck, faCircleUser } from '@fortawesome/sharp-solid-svg-icons';
import cn from 'classnames';
import React from 'react';
import { View } from 'react-native';

interface AvatarBadgeProps {
    isMe?: boolean;
    verified?: boolean;
    size: number;
    /** What the picture sits on. The ring around the badge takes that colour, so it reads as cut out of the picture. */
    surface: 'card' | 'page';
}

/** The "this is you" or verified mark on the lower right of a profile picture. Its parent wraps just the picture. */
export const AvatarBadge: React.FC<AvatarBadgeProps> = ({ isMe, verified, size, surface }) => {
    if (!isMe && !verified) return null;

    return (
        <View
            className={cn(
                'absolute -bottom-1 -right-1 rounded-full p-0.5',
                surface === 'card' ? 'bg-white dark:bg-blue-900' : 'bg-gold-50 dark:bg-blue-950'
            )}
        >
            <Icon color="brand" icon={isMe ? faCircleUser : faCircleCheck} size={size} />
        </View>
    );
};

/** The red "streaming now" ring around a profile picture. Its parent wraps just the picture; render it before the badge, which sits on top. */
export const AvatarLiveRing: React.FC = () => <View className="absolute -inset-1 rounded-full border-2 border-red-600" />;
