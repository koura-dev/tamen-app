import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { PanResponderInstance } from 'react-native';
import type { LayoutChangeEvent } from 'react-native';
import type { ThemeColors } from '../../theme/tokens';
import { tokens } from '../../theme/tokens';

type FontSizeBarProps = {
  isRTL: boolean;
  fontSize: number;
  fontRatio: number;
  sliderThumbOffset: number;
  sliderPanResponder: PanResponderInstance;
  decreaseLabel: string;
  increaseLabel: string;
  readingSizeLabel: string;
  colors: ThemeColors;
  onDecrease: () => void;
  onIncrease: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
};

export function FontSizeBar(props: FontSizeBarProps) {
  return (
    <View style={[styles.bar, { backgroundColor: props.colors.surface, flexDirection: props.isRTL ? 'row-reverse' : 'row' }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={props.decreaseLabel} onPress={props.onDecrease} style={styles.edgeButton}>
        <Text style={[styles.smallA, { color: props.colors.muted }]}>A</Text>
      </Pressable>
      <View
        {...props.sliderPanResponder.panHandlers}
        onLayout={props.onLayout}
        accessibilityRole="adjustable"
        accessibilityLabel={props.readingSizeLabel}
        accessibilityValue={{ min: tokens.sizes.readingFontMin, max: tokens.sizes.readingFontMax, now: props.fontSize }}
        style={[styles.track, { backgroundColor: props.colors.line }]}
      >
        <View style={[styles.fill, { backgroundColor: props.colors.primary, width: `${Math.max(0, Math.min(1, props.fontRatio)) * 100}%`, alignSelf: props.isRTL ? 'flex-end' : 'flex-start' }]} />
        <View style={[styles.thumb, { backgroundColor: props.colors.primary, borderColor: props.colors.surface, ...(props.isRTL ? { right: props.sliderThumbOffset } : { left: props.sliderThumbOffset }) }]} />
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={props.increaseLabel} onPress={props.onIncrease} style={styles.edgeButton}>
        <Text style={[styles.largeA, { color: props.colors.text }]}>A</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { marginHorizontal: tokens.spacing[16], marginBottom: tokens.spacing[4], borderRadius: tokens.radii.card, paddingHorizontal: tokens.spacing[16], height: tokens.quran.fontBarHeight, alignItems: 'center', gap: tokens.spacing[12] },
  edgeButton: { width: tokens.quran.fontEdgeSize, height: tokens.quran.fontEdgeSize, alignItems: 'center', justifyContent: 'center' },
  smallA: { fontSize: tokens.quran.fontSmallSize, fontWeight: tokens.type.weight.medium },
  largeA: { fontSize: tokens.quran.fontLargeSize, fontWeight: tokens.type.weight.semibold },
  track: { flex: 1, height: tokens.sizes.sliderTrack, borderRadius: tokens.radii.pill, position: 'relative', justifyContent: 'center' },
  fill: { height: '100%', borderRadius: tokens.radii.pill },
  thumb: { position: 'absolute', width: tokens.sizes.sliderThumb, height: tokens.sizes.sliderThumb, borderRadius: tokens.radii.pill, borderWidth: tokens.sizes.sliderThumbBorder },
});
