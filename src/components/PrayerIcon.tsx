import Svg, { Circle, Line, Path } from 'react-native-svg';
import type { PrayerKey } from '../prayer/calculation';
import { tokens } from '../theme/tokens';

export type PrayerIconKey = PrayerKey | 'sunrise';

export function PrayerIcon({
  name,
  color,
  size = 20,
}: {
  name: PrayerIconKey;
  color: string;
  size?: number;
}) {
  const stroke = {
    stroke: color,
    strokeWidth: tokens.sizes.iconStroke,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      {(name === 'fajr' || name === 'sunrise') && (
        <>
          <Path d="M12 3v3M5.6 7.6l2.1 2.1M18.4 7.6l-2.1 2.1M3 16h18" {...stroke} />
          <Path d="M7 16a5 5 0 0 1 10 0" {...stroke} />
        </>
      )}
      {(name === 'dhuhr' || name === 'asr') && (
        <>
          <Circle cx="12" cy="12" r="4" {...stroke} />
          <Line x1="12" y1="3" x2="12" y2="5" {...stroke} />
          <Line x1="12" y1="19" x2="12" y2="21" {...stroke} />
          <Line x1="3" y1="12" x2="5" y2="12" {...stroke} />
          <Line x1="19" y1="12" x2="21" y2="12" {...stroke} />
          <Line x1="5.6" y1="5.6" x2="7.1" y2="7.1" {...stroke} />
          <Line x1="16.9" y1="16.9" x2="18.4" y2="18.4" {...stroke} />
          <Line x1="18.4" y1="5.6" x2="16.9" y2="7.1" {...stroke} />
          <Line x1="7.1" y1="16.9" x2="5.6" y2="18.4" {...stroke} />
        </>
      )}
      {name === 'maghrib' && (
        <>
          <Path d="M12 4v6m0 0-2.5-2.5M12 10l2.5-2.5M3 17h18" {...stroke} />
          <Path d="M7 17a5 5 0 0 1 10 0" {...stroke} />
        </>
      )}
      {name === 'isha' && (
        <Path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" {...stroke} />
      )}
    </Svg>
  );
}

export function PinIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path
        d="M12 21s-6-5.7-6-11a6 6 0 1 1 12 0c0 5.3-6 11-6 11Z"
        fill="none"
        stroke={color}
        strokeWidth={tokens.sizes.iconStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle
        cx="12"
        cy="10"
        r="2"
        fill="none"
        stroke={color}
        strokeWidth={tokens.sizes.iconStroke}
      />
    </Svg>
  );
}

export function BellIcon({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path
        d="M6 16v-5a6 6 0 1 1 12 0v5l2 2H4l2-2Zm4 2a2 2 0 0 0 4 0"
        fill="none"
        stroke={color}
        strokeWidth={tokens.sizes.iconStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
