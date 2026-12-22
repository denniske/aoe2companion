import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { castArray } from 'lodash';
import Svg, { Path } from 'react-native-svg';
import { withUniwind } from 'uniwind';

interface OutlinedIconProps {
    icon: IconDefinition;
    /** Height of the icon itself, the outline is added around it. */
    size: number;
    outlineWidth?: number;
    color?: string;
    outlineColor?: string;
}

/**
 * An icon with a border that follows its shape. Give the border the color of the background to make the icon look cut out of whatever it overlaps.
 */
function BaseOutlinedIcon({ icon, size, outlineWidth = 1.5, color, outlineColor }: OutlinedIconProps) {
    const [width, height, , , path] = icon.icon;
    const paths = castArray(path);
    const unitsPerPixel = height / size;
    const padding = outlineWidth * unitsPerPixel;

    return (
        <Svg
            width={width / unitsPerPixel + 2 * outlineWidth}
            height={size + 2 * outlineWidth}
            viewBox={`${-padding} ${-padding} ${width + 2 * padding} ${height + 2 * padding}`}
        >
            {/* The stroke is centered on the edge, so only half of it is outside of the icon. */}
            {paths.map((d) => (
                <Path key={`outline-${d}`} d={d} fill={outlineColor} stroke={outlineColor} strokeWidth={2 * padding} strokeLinejoin="round" />
            ))}
            {paths.map((d) => (
                <Path key={d} d={d} fill={color} />
            ))}
        </Svg>
    );
}

export const OutlinedIcon = withUniwind(BaseOutlinedIcon);
