import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { ThemeColors } from '../../theme/tokens';
import { tokens } from '../../theme/tokens';

type SurahNavigatorProps = {
  isRTL: boolean;
  validSurahId: number;
  previousLabel: string;
  nextLabel: string;
  colors: ThemeColors;
  onPrevious: () => void;
  onNext: () => void;
};

export function SurahNavigator(props: SurahNavigatorProps) {
  return (
    <View style={[styles.bar, { flexDirection: props.isRTL ? 'row-reverse' : 'row' }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={props.previousLabel}
        accessibilityState={{ disabled: props.validSurahId <= 1 }}
        disabled={props.validSurahId <= 1}
        onPress={props.onPrevious}
        style={[styles.button, { backgroundColor: props.colors.surface, borderColor: props.colors.line, opacity: props.validSurahId <= 1 ? 0.45 : 1, flexDirection: props.isRTL ? 'row-reverse' : 'row' }]}
      >
        <ChevronIcon color={props.colors.primary} pointsLeft={!props.isRTL} />
        <Text style={[styles.label, { color: props.colors.text }]}>{props.previousLabel}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={props.nextLabel}
        accessibilityState={{ disabled: props.validSurahId >= 114 }}
        disabled={props.validSurahId >= 114}
        onPress={props.onNext}
        style={[styles.button, { backgroundColor: props.colors.surface, borderColor: props.colors.line, opacity: props.validSurahId >= 114 ? 0.45 : 1, flexDirection: props.isRTL ? 'row-reverse' : 'row' }]}
      >
        <Text style={[styles.label, { color: props.colors.text }]}>{props.nextLabel}</Text>
        <ChevronIcon color={props.colors.primary} pointsLeft={props.isRTL} />
      </Pressable>
    </View>
  );
}

function ChevronIcon({ color, pointsLeft }: { color: string; pointsLeft: boolean }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" style={{ transform: [{ scaleX: pointsLeft ? 1 : -1 }] }} accessible={false}>
      <Path d="m14 5-7 7 7 7" fill="none" stroke={color} strokeWidth={tokens.sizes.iconStroke} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  bar: { marginHorizontal: tokens.spacing[16], marginBottom: tokens.spacing[8], gap: tokens.spacing[8] },
  button: { flex: 1, minHeight: tokens.sizes.touchTarget, borderRadius: tokens.radii.medium, borderWidth: 1, paddingHorizontal: tokens.spacing[8], alignItems: 'center', justifyContent: 'center', gap: tokens.spacing[4] },
  label: { flexShrink: 1, fontSize: tokens.type.caption, fontWeight: tokens.type.weight.medium, textAlign: 'center' },
});
