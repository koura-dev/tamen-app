import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ThemeColors } from '../../theme/tokens';
import { tokens } from '../../theme/tokens';

type JuzRowProps = {
  index: number;
  isRTL: boolean;
  formattedNumber: string;
  title: string;
  range: string;
  colors: ThemeColors;
  accessibilityLabel: string;
  onPress: () => void;
};

export function JuzRow(props: JuzRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel}
      onPress={props.onPress}
      style={({ pressed }) => [styles.row, {
        flexDirection: props.isRTL ? 'row-reverse' : 'row',
        borderTopWidth: props.index === 0 ? 0 : StyleSheet.hairlineWidth,
        borderTopColor: props.colors.line,
        backgroundColor: pressed ? props.colors.tint : 'transparent',
      }]}
    >
      <View style={styles.diamondWrap}>
        <View style={[styles.diamond, { borderColor: props.colors.gold }]} />
        <Text style={[styles.numberText, { color: props.colors.goldText }]}>{props.formattedNumber}</Text>
      </View>
      <View style={[styles.text, { alignItems: props.isRTL ? 'flex-end' : 'flex-start' }]}>
        <Text style={[styles.name, { color: props.colors.text, textAlign: props.isRTL ? 'right' : 'left' }]}>{props.title}</Text>
        <Text numberOfLines={1} style={[styles.details, { color: props.colors.muted, textAlign: props.isRTL ? 'right' : 'left' }]}>{props.range}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { height: tokens.quran.listRowHeight, paddingVertical: tokens.spacing[8], alignItems: 'center', gap: tokens.spacing[12] },
  diamondWrap: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  diamond: { position: 'absolute', width: 24, height: 24, borderWidth: 1, borderRadius: 4, transform: [{ rotate: '45deg' }] },
  numberText: { ...tokens.typography.label, fontSize: tokens.typography.caption.fontSize },
  text: { flex: 1, justifyContent: 'center', gap: tokens.spacing[4], minWidth: 0 },
  name: { ...tokens.typography.label },
  details: { ...tokens.typography.caption },
});
