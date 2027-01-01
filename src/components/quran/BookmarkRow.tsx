import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ThemeColors } from '../../theme/tokens';
import { tokens } from '../../theme/tokens';

type BookmarkRowProps = {
  isRTL: boolean;
  surahName: string;
  verseLabel: string;
  colors: ThemeColors;
  accessibilityLabel: string;
  onPress: () => void;
};

export function BookmarkRow(props: BookmarkRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel}
      onPress={props.onPress}
      style={({ pressed }) => [styles.card, {
        backgroundColor: pressed ? props.colors.tint : props.colors.surface,
        flexDirection: props.isRTL ? 'row-reverse' : 'row',
      }]}
    >
      <View style={[styles.text, { alignItems: props.isRTL ? 'flex-end' : 'flex-start' }]}>
        <Text style={[styles.name, { color: props.colors.text, textAlign: props.isRTL ? 'right' : 'left' }]}>{props.surahName}</Text>
        <Text style={[styles.details, { color: props.colors.muted, textAlign: props.isRTL ? 'right' : 'left' }]}>{props.verseLabel}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { height: tokens.quran.listRowHeight, borderRadius: tokens.radii.listCard, paddingHorizontal: tokens.spacing[16], paddingVertical: tokens.spacing[8], marginBottom: tokens.spacing[8], alignItems: 'center' },
  text: { flex: 1, justifyContent: 'center', gap: tokens.spacing[4], minWidth: 0 },
  name: { ...tokens.typography.label },
  details: { ...tokens.typography.caption },
});
