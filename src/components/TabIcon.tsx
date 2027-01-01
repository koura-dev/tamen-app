import Svg, { Circle, Path } from 'react-native-svg';
import type { ColorValue } from 'react-native';
import { tokens } from '../theme/tokens';

export type TabIconName =
  | 'home'
  | 'quran'
  | 'azkar'
  | 'prayer'
  | 'settings'
  | 'tasbih'
  | 'favorite'
  | 'reminder';

type TabIconProps = {
  name: TabIconName;
  color: ColorValue;
  size?: number;
};

export function TabIcon({ name, color, size = tokens.sizes.tabIcon }: TabIconProps) {
  const stroke = {
    stroke: color,
    strokeWidth: tokens.sizes.iconStroke,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      {name === 'home' && (
        <>
          <Path d="M3 10.5 12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 13 20v-5h-2v5a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 4 20v-9.5Z" {...stroke} />
        </>
      )}
      {name === 'quran' && (
        <>
          <Path d="M2 5c2-1.5 5-2 10-2s8 .5 10 2v14c-2-1.5-5-2-10-2s-8 .5-10 2V5z" {...stroke} />
          <Path d="M12 3v16" {...stroke} />
          <Path d="M6 8h3M15 8h3M6 12h3M15 12h3" {...stroke} />
        </>
      )}
      {name === 'azkar' && (
        <>
          <Path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H12v20H6.5A2.5 2.5 0 0 1 4 19.5z" {...stroke} />
          <Path d="M20 19.5v-15A2.5 2.5 0 0 0 17.5 2H12v20h5.5a2.5 2.5 0 0 0 2.5-2.5z" {...stroke} />
          <Path d="M8 7h2M8 11h2M14 7h2M14 11h2" {...stroke} />
        </>
      )}
      {name === 'prayer' && (
        <>
          <Path d="M3 21h18" {...stroke} />
          <Path d="M6 21v-7a6 6 0 0 1 12 0v7" {...stroke} />
          <Path d="M12 3v3" {...stroke} />
          <Path d="M9 21v-4a3 3 0 0 1 6 0v4" {...stroke} />
          <Path d="M4 21v-9M20 21v-9" {...stroke} />
        </>
      )}
      {name === 'settings' && (
        <>
          <Circle cx="12" cy="12" r="3.5" {...stroke} />
          <Path
            d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"
            {...stroke}
          />
        </>
      )}
      {name === 'tasbih' && (
        <>
          <Circle cx="12" cy="12" r="7.5" {...stroke} />
          <Circle cx="12" cy="2.8" r="1.2" {...stroke} />
          <Path d="M12 4v.5M12 19.5V22" {...stroke} />
          <Circle cx="12" cy="22" r="1" {...stroke} />
        </>
      )}
      {name === 'favorite' && (
        <Path
          d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z"
          {...stroke}
        />
      )}
      {name === 'reminder' && (
        <Path
          d="M6 16v-5a6 6 0 1 1 12 0v5l2 2H4l2-2Zm4 2a2 2 0 0 0 4 0M12 2v1"
          {...stroke}
        />
      )}
    </Svg>
  );
}
