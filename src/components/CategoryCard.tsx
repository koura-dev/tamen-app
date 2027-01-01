import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Polygon } from 'react-native-svg';
import { ThemeColors, tokens } from '../theme/tokens';
import { AzkarCategoryId } from '../azkar/types';

type CategoryCardProps = {
  id: AzkarCategoryId;
  title: string;
  count: string;
  completed: boolean;
  progress: number;
  available: boolean;
  highlighted?: boolean;
  isRTL: boolean;
  theme: { colors: ThemeColors; dark: boolean };
  onPress?: () => void;
};

function GoldCategoryIcon({ id }: { id: AzkarCategoryId }) {
  const goldColor = '#D4AF37';
  if (id === 'morning') {
    return (
      <Svg width={30} height={30} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="5" fill={goldColor} stroke={goldColor} strokeWidth="1.5" />
        <Line x1="12" y1="1" x2="12" y2="3" stroke={goldColor} strokeWidth="2" strokeLinecap="round" />
        <Line x1="12" y1="21" x2="12" y2="23" stroke={goldColor} strokeWidth="2" strokeLinecap="round" />
        <Line x1="4.22" y1="4.22" x2="5.64" y2="5.64" stroke={goldColor} strokeWidth="2" strokeLinecap="round" />
        <Line x1="18.36" y1="18.36" x2="19.78" y2="19.78" stroke={goldColor} strokeWidth="2" strokeLinecap="round" />
        <Line x1="1" y1="12" x2="3" y2="12" stroke={goldColor} strokeWidth="2" strokeLinecap="round" />
        <Line x1="21" y1="12" x2="23" y2="12" stroke={goldColor} strokeWidth="2" strokeLinecap="round" />
        <Line x1="4.22" y1="19.78" x2="5.64" y2="18.36" stroke={goldColor} strokeWidth="2" strokeLinecap="round" />
        <Line x1="18.36" y1="5.64" x2="19.78" y2="4.22" stroke={goldColor} strokeWidth="2" strokeLinecap="round" />
      </Svg>
    );
  }
  if (id === 'evening') {
    return (
      <Svg width={30} height={30} viewBox="0 0 24 24" fill="none">
        <Path
          d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
          fill={goldColor}
          stroke={goldColor}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <Polygon
          points="12,2 13.5,6 18,6.5 14.5,9.5 15.5,14 12,11.5 8.5,14 9.5,9.5 6,6.5 10.5,6"
          fill={goldColor}
          transform="scale(0.35) translate(30, 2)"
        />
      </Svg>
    );
  }
  if (id === 'after-prayer') {
    return (
      <Svg width={30} height={30} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="10" stroke={goldColor} strokeWidth="2.2" fill={goldColor} fillOpacity={0.15} />
        <Path d="M7.5 12l3 3 6-6.5" stroke={goldColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    );
  }
  return (
    <Svg width={30} height={30} viewBox="0 0 24 24" fill="none">
      <Path
        d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v4M10 8v4"
        stroke={goldColor}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="7" cy="11" r="1.5" fill={goldColor} />
    </Svg>
  );
}

export function CategoryCard({
  id,
  title,
  count,
  completed,
  available,
  highlighted = false,
  isRTL,
  theme,
  onPress,
}: CategoryCardProps) {
  const shadow = theme.dark ? tokens.shadows.dark : tokens.shadows.light;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${count}`}
      accessibilityState={{ disabled: !available }}
      disabled={!available}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.dark ? theme.colors.surface : '#FFFFFF',
          borderColor: highlighted ? '#D4AF37' : theme.dark ? theme.colors.line : '#EAE3D2',
          borderBottomColor: '#D4AF37',
          shadowColor: shadow.color,
          shadowOpacity: available ? 0.12 : 0,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
          elevation: available ? 4 : 0,
          opacity: !available ? 0.65 : pressed ? 0.88 : 1,
          transform: [{ scale: pressed && available ? 0.97 : 1 }],
        },
      ]}
    >
      <View style={styles.iconBox}>
        <GoldCategoryIcon id={id} />
      </View>

      <Text
        allowFontScaling
        numberOfLines={1}
        style={[
          styles.title,
          {
            color: theme.colors.text,
            fontFamily: tokens.typography.label.fontFamily,
          },
        ]}
      >
        {title}
      </Text>

      <View style={[styles.bottomRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <View style={[styles.countPill, { backgroundColor: theme.dark ? theme.colors.tint : '#F4F0E8' }]}>
          <Text style={[styles.countText, { color: theme.dark ? theme.colors.text : '#3A4240' }]}>
            {count}
          </Text>
        </View>

        <View style={[styles.arrowCircle, { backgroundColor: theme.dark ? theme.colors.tint : '#F0EBE1' }]}>
          <Text style={styles.arrowText}>{isRTL ? '‹' : '›'}</Text>
        </View>
      </View>

      {completed && available ? (
        <View style={styles.completedBadge}>
          <Text style={styles.completedCheck}>✓</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 168,
    borderRadius: 24,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderBottomWidth: 3,
    position: 'relative',
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: '#0C4538',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 4,
  },
  bottomRow: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  countPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
  },
  arrowCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0C4538',
    marginTop: -2,
  },
  completedBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#0F5C4D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedCheck: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
