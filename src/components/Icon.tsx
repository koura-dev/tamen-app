import Svg, { Circle, Path } from 'react-native-svg';
import { tokens } from '../theme/tokens';

export type IllustrationIconName = 'book' | 'beads' | 'clock' | 'compass';

type IconProps = {
  name: IllustrationIconName;
  color: string;
  accentColor?: string;
  size?: number;
};

export function Icon({
  name,
  color,
  accentColor = color,
  size = tokens.sizes.illustrationIcon,
}: IconProps) {
  const common = {
    stroke: color,
    strokeWidth: tokens.sizes.iconStroke,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      {name === 'book' && (
        <>
          <Path
            d="M12 7.5c-1.3-2-3.4-3-6.8-3H3.5v15h5.3c1.3 0 2.4.4 3.2 1.2"
            {...common}
          />
          <Path
            d="M12 7.5c1.3-2 3.4-3 6.8-3h1.7v15h-5.3c-1.3 0-2.4.4-3.2 1.2"
            {...common}
          />
          <Path d="M12 7.5v13.2M6.5 8h2.8M14.7 8h2.8" {...common} />
          <Path d="M7 11h2.3M14.7 11H17" stroke={accentColor} strokeWidth={tokens.sizes.iconStroke} strokeLinecap="round" />
        </>
      )}
      {name === 'beads' && (
        <>
          <Path d="M7 5.2a9 9 0 1 0 10 0" {...common} />
          <Circle cx="7" cy="5.2" r="1.5" fill={accentColor} stroke={color} strokeWidth={tokens.sizes.iconStroke} />
          <Circle cx="12" cy="3.1" r="1.5" fill={color} stroke={color} strokeWidth={tokens.sizes.iconStroke} />
          <Circle cx="17" cy="5.2" r="1.5" fill={accentColor} stroke={color} strokeWidth={tokens.sizes.iconStroke} />
          <Path d="M12 21v-2m0 2 2 1" stroke={accentColor} strokeWidth={tokens.sizes.iconStroke} strokeLinecap="round" />
        </>
      )}
      {name === 'clock' && (
        <>
          <Circle cx="12" cy="12" r="9" {...common} />
          <Path d="M12 7v5l3.5 2" stroke={accentColor} strokeWidth={tokens.sizes.iconStroke} strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {name === 'compass' && (
        <>
          <Circle cx="12" cy="12" r="9" {...common} />
          <Path
            d="m15.5 8.5-2.3 4.7-4.7 2.3 2.3-4.7 4.7-2.3Z"
            fill={accentColor}
            stroke={color}
            strokeWidth={tokens.sizes.iconStroke}
            strokeLinejoin="round"
          />
        </>
      )}
    </Svg>
  );
}
