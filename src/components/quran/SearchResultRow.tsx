import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ThemeColors } from '../../theme/tokens';
import { tokens } from '../../theme/tokens';

type SearchResultRowProps = {
  isRTL: boolean;
  surahName: string;
  verseNumber: string;
  text: string;
  colors: ThemeColors;
  accessibilityLabel: string;
  onPress: () => void;
};

export function SearchResultRow(props: SearchResultRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel}
      onPress={props.onPress}
      style={({ pressed }) => [styles.row, {
        borderTopColor: props.colors.line,
        backgroundColor: pressed ? props.colors.tint : 'transparent',
      }]}
    >
      <View style={[styles.title, { flexDirection: props.isRTL ? 'row-reverse' : 'row' }]}>
        <Text style={[styles.name, { color: props.colors.text }]}>{props.surahName}</Text>
        <Text style={[styles.details, { color: props.colors.muted }]}>·</Text>
        <Text style={[styles.details, { color: props.colors.muted }]}>{props.verseNumber}</Text>
      </View>
      <Text numberOfLines={3} style={[styles.verse, { color: props.colors.text }]}>{props.text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: tokens.spacing[12], borderTopWidth: StyleSheet.hairlineWidth },
  title: { alignItems: 'center', gap: tokens.spacing[4] },
  name: { ...tokens.typography.label },
  details: { ...tokens.typography.caption },
  verse: { marginTop: tokens.spacing[8], ...tokens.typography.subtitle, lineHeight: tokens.typography.subtitle.fontSize * 1.8, textAlign: 'right' },
});
